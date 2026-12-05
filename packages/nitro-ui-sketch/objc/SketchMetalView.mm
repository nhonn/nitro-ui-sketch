#import "SketchMetalView.h"

#import <Metal/Metal.h>
#import <QuartzCore/CAMetalLayer.h>

#include <atomic>
#include <memory>
#include <vector>

#include "sketch/engine/Engine.hpp"
#include "sketch/engine/Platform.hpp"
#include "tgfx/core/ColorSpace.h"
#include "tgfx/gpu/metal/MetalWindow.h"

/** What the pan, pinch and rotation gestures act on, chosen when the first of them begins. */
typedef NS_ENUM(NSInteger, SketchGestureTarget) {
  SketchGestureTargetNone,
  SketchGestureTargetViewport,
  SketchGestureTargetRuler,
};

@interface SketchMetalView () <UIGestureRecognizerDelegate>
@end

@implementation SketchMetalView {
  std::shared_ptr<sketch::Engine> _engine;
  uint32_t _engineId;
  CAMetalLayer* _metalLayer;
  CADisplayLink* _displayLink;
  dispatch_queue_t _renderQueue;
  std::atomic<bool> _needsDraw;
  std::atomic<bool> _drawPending;
  std::atomic<double> _drawableWidth;
  std::atomic<double> _drawableHeight;
  // Render queue only.
  bool _windowBound;
  __weak UITouch* _strokeTouch;
  BOOL _strokeIsPencil;
  UIPinchGestureRecognizer* _pinch;
  UIPanGestureRecognizer* _pan;
  UIRotationGestureRecognizer* _rotation;
  SketchGestureTarget _gestureTarget;
}

+ (Class)layerClass {
  return [CAMetalLayer class];
}

- (instancetype)initWithFrame:(CGRect)frame {
  if (self = [super initWithFrame:frame]) {
    [self commonInit];
  }
  return self;
}

- (instancetype)initWithCoder:(NSCoder*)coder {
  if (self = [super initWithCoder:coder]) {
    [self commonInit];
  }
  return self;
}

- (void)commonInit {
  sketch::platform::attach();
  _engine = sketch::Engine::create();
  _engineId = _engine->id();
  __weak SketchMetalView* weakSelf = self;
  _engine->setWakeCallback([weakSelf] { [weakSelf wake]; });
  _needsDraw = true;
  _drawPending = false;
  _drawableWidth = 0;
  _drawableHeight = 0;
  _windowBound = false;
  _renderQueue = dispatch_queue_create("nitro.ui.sketch.render", DISPATCH_QUEUE_SERIAL);
  dispatch_set_target_queue(_renderQueue, dispatch_get_global_queue(QOS_CLASS_USER_INTERACTIVE, 0));

  self.opaque = NO;
  self.multipleTouchEnabled = YES;
  self.contentScaleFactor = UIScreen.mainScreen.nativeScale;
  _metalLayer = (CAMetalLayer*)self.layer;
  _metalLayer.device = MTLCreateSystemDefaultDevice();
  _metalLayer.pixelFormat = MTLPixelFormatBGRA8Unorm;
  _metalLayer.opaque = NO;
  CGColorSpaceRef srgb = CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
  _metalLayer.colorspace = srgb;
  CGColorSpaceRelease(srgb);
  _metalLayer.contentsScale = self.contentScaleFactor;

  _pinch = [[UIPinchGestureRecognizer alloc] initWithTarget:self action:@selector(handlePinch:)];
  _pinch.delegate = self;
  _pinch.allowedTouchTypes = @[ @(UITouchTypeDirect) ];
  [self addGestureRecognizer:_pinch];
  _pan = [[UIPanGestureRecognizer alloc] initWithTarget:self action:@selector(handlePan:)];
  _pan.delegate = self;
  _pan.allowedTouchTypes = @[ @(UITouchTypeDirect) ];
  _pan.maximumNumberOfTouches = 2;
  [self addGestureRecognizer:_pan];
  _rotation = [[UIRotationGestureRecognizer alloc] initWithTarget:self action:@selector(handleRotation:)];
  _rotation.delegate = self;
  _rotation.allowedTouchTypes = @[ @(UITouchTypeDirect) ];
  [self addGestureRecognizer:_rotation];

  // The link retains its target; `releaseEngine` invalidates it to break that cycle.
  _displayLink = [CADisplayLink displayLinkWithTarget:self selector:@selector(tick)];
  [_displayLink addToRunLoop:NSRunLoop.mainRunLoop forMode:NSRunLoopCommonModes];
}

- (uint32_t)engineId {
  return _engine != nullptr ? _engineId : 0;
}

- (void)layoutSubviews {
  [super layoutSubviews];
  if (_engine == nullptr) {
    return;
  }
  const CGFloat scale = self.contentScaleFactor;
  const CGSize size = self.bounds.size;
  _metalLayer.contentsScale = scale;
  _metalLayer.drawableSize = CGSizeMake(size.width * scale, size.height * scale);
  _drawableWidth = size.width * scale;
  _drawableHeight = size.height * scale;
  _engine->resize(static_cast<float>(size.width), static_cast<float>(size.height), static_cast<float>(scale));
  [self wake];
}

- (void)didMoveToWindow {
  [super didMoveToWindow];
  if (self.window == nil) {
    _displayLink.paused = YES;
  } else {
    [self wake];
  }
}

// MARK: Rendering

- (void)wake {
  _needsDraw = true;
  if (NSThread.isMainThread) {
    if (self.window != nil) {
      _displayLink.paused = NO;
    }
    return;
  }
  __weak SketchMetalView* weakSelf = self;
  dispatch_async(dispatch_get_main_queue(), ^{
    SketchMetalView* view = weakSelf;
    if (view != nil && view.window != nil) {
      view->_displayLink.paused = NO;
    }
  });
}

- (void)tick {
  if (_engine == nullptr || !_needsDraw.exchange(false)) {
    _displayLink.paused = YES;
    return;
  }
  if (_drawPending.exchange(true)) {
    // The previous frame is still rendering; try again next tick.
    _needsDraw = true;
    return;
  }
  // Raw pointers: the engine is destroyed only after `releaseEngine` drains this serial queue.
  sketch::Engine* engine = _engine.get();
  CAMetalLayer* layer = _metalLayer;
  __weak SketchMetalView* weakSelf = self;
  const double width = _drawableWidth;
  const double height = _drawableHeight;
  dispatch_async(_renderQueue, ^{
    SketchMetalView* view = weakSelf;
    if (view == nil) {
      return;
    }
    if (!view->_windowBound && width > 0 && height > 0) {
      auto window = tgfx::MetalWindow::MakeFrom(layer, nullptr, tgfx::ColorSpace::SRGB());
      if (window != nullptr) {
        engine->setWindow(window);
        view->_windowBound = true;
      }
    }
    engine->draw();
    view->_drawPending = false;
  });
}

- (void)releaseEngine {
  if (_engine == nullptr) {
    return;
  }
  [_displayLink invalidate];
  _displayLink = nil;
  _engine->setWakeCallback(nullptr);
  // Destroy the engine on the main thread once the render queue has dropped its surface.
  __block std::shared_ptr<sketch::Engine> engine = std::move(_engine);
  _engine = nullptr;
  dispatch_async(_renderQueue, ^{
    engine->setWindow(nullptr);
    dispatch_async(dispatch_get_main_queue(), ^{
      engine.reset();
    });
  });
}

// MARK: Touches

- (sketch::TouchSample)sampleFrom:(UITouch*)touch {
  const BOOL pencil = touch.type == UITouchTypePencil;
  const CGPoint location = [touch preciseLocationInView:self];
  sketch::TouchSample sample;
  sample.x = static_cast<float>(location.x);
  sample.y = static_cast<float>(location.y);
  sample.time = touch.timestamp;
  sample.force = pencil && touch.maximumPossibleForce > 0
                     ? static_cast<float>(touch.force / touch.maximumPossibleForce)
                     : -1.0f;
  sample.altitude = static_cast<float>(touch.altitudeAngle);
  sample.azimuth = static_cast<float>([touch azimuthAngleInView:self]);
  sample.stylus = pencil;
  return sample;
}

- (void)touchesBegan:(NSSet<UITouch*>*)touches withEvent:(UIEvent*)event {
  [super touchesBegan:touches withEvent:event];
  if (_engine == nullptr) {
    return;
  }
  if (touches.count == [event touchesForView:self].count) {
    // Every touch on this view is new: the first contact of a gesture.
    _engine->touchDown();
  }
  if (_strokeTouch != nil) {
    // One stroke at a time; while a pencil draws, other touches are palm rejected.
    return;
  }
  for (UITouch* touch in touches) {
    const BOOL pencil = touch.type == UITouchTypePencil;
    // A finger on the ruler moves it instead of drawing.
    const BOOL finger = touch.type == UITouchTypeDirect && _engine->fingerDraws() &&
                        ![self rulerContains:[touch locationInView:self]];
    if ((pencil || finger) && _gestureTarget == SketchGestureTargetNone) {
      _strokeTouch = touch;
      _strokeIsPencil = pencil;
      _engine->touchBegan([self sampleFrom:touch]);
      return;
    }
  }
}

- (void)touchesMoved:(NSSet<UITouch*>*)touches withEvent:(UIEvent*)event {
  [super touchesMoved:touches withEvent:event];
  UITouch* stroke = _strokeTouch;
  if (_engine == nullptr || stroke == nil || ![touches containsObject:stroke]) {
    return;
  }
  std::vector<sketch::TouchSample> samples;
  NSArray<UITouch*>* coalesced = [event coalescedTouchesForTouch:stroke];
  if (coalesced.count == 0) {
    samples.push_back([self sampleFrom:stroke]);
  } else {
    samples.reserve(coalesced.count);
    for (UITouch* touch in coalesced) samples.push_back([self sampleFrom:touch]);
  }
  std::vector<sketch::TouchSample> predicted;
  for (UITouch* touch in [event predictedTouchesForTouch:stroke]) predicted.push_back([self sampleFrom:touch]);
  _engine->touchMoved(samples, predicted);
}

- (void)touchesEnded:(NSSet<UITouch*>*)touches withEvent:(UIEvent*)event {
  [super touchesEnded:touches withEvent:event];
  [self updateGestureTarget];
  UITouch* stroke = _strokeTouch;
  if (_engine == nullptr || stroke == nil || ![touches containsObject:stroke]) {
    return;
  }
  _strokeTouch = nil;
  _engine->touchEnded([self sampleFrom:stroke]);
}

- (void)touchesCancelled:(NSSet<UITouch*>*)touches withEvent:(UIEvent*)event {
  [super touchesCancelled:touches withEvent:event];
  [self updateGestureTarget];
  UITouch* stroke = _strokeTouch;
  if (_engine == nullptr || stroke == nil || ![touches containsObject:stroke]) {
    return;
  }
  _strokeTouch = nil;
  _engine->touchCancelled();
}

// MARK: Zoom, pan and ruler

- (BOOL)rulerContains:(CGPoint)point {
  return _engine->rulerContains(static_cast<float>(point.x), static_cast<float>(point.y));
}

- (BOOL)gestureRecognizerShouldBegin:(UIGestureRecognizer*)recognizer {
  if (_engine == nullptr) {
    return NO;
  }
  if (_strokeTouch != nil && _strokeIsPencil) {
    return NO;
  }
  SketchGestureTarget target = _gestureTarget;
  if (target == SketchGestureTargetNone) {
    // A drawing finger that slides onto the ruler keeps drawing.
    const BOOL onRuler = _strokeTouch == nil && [self rulerContains:[recognizer locationInView:self]];
    target = onRuler ? SketchGestureTargetRuler : SketchGestureTargetViewport;
  }
  BOOL begins;
  if (target == SketchGestureTargetRuler) {
    begins = recognizer != _pinch;
  } else if (recognizer == _pan) {
    begins = _pan.numberOfTouches >= (_engine->fingerDraws() ? 2u : 1u);
  } else {
    begins = recognizer != _rotation;
  }
  if (begins && _gestureTarget == SketchGestureTargetNone) {
    _gestureTarget = target;
    if (target == SketchGestureTargetRuler) {
      _engine->beginRulerGesture();
    } else {
      _engine->beginViewportGesture();
    }
  }
  return begins;
}

- (BOOL)ownsRecognizer:(UIGestureRecognizer*)recognizer {
  return recognizer == _pinch || recognizer == _pan || recognizer == _rotation;
}

- (BOOL)gestureRecognizer:(UIGestureRecognizer*)recognizer
    shouldRecognizeSimultaneouslyWithGestureRecognizer:(UIGestureRecognizer*)other {
  return [self ownsRecognizer:recognizer] && [self ownsRecognizer:other];
}

- (BOOL)isActive:(UIGestureRecognizer*)recognizer {
  return recognizer.state == UIGestureRecognizerStateBegan || recognizer.state == UIGestureRecognizerStateChanged;
}

/** Ends the gesture once none of its recognizers is active, including one that failed after it was allowed to begin. */
- (void)updateGestureTarget {
  if (_engine == nullptr || _gestureTarget == SketchGestureTargetNone) {
    return;
  }
  if ([self isActive:_pinch] || [self isActive:_pan] || [self isActive:_rotation]) {
    return;
  }
  if (_gestureTarget == SketchGestureTargetViewport) {
    _engine->endViewportGesture();
  }
  _gestureTarget = SketchGestureTargetNone;
}

- (void)handlePinch:(UIPinchGestureRecognizer*)pinch {
  if (_engine != nullptr && pinch.state == UIGestureRecognizerStateChanged &&
      _gestureTarget == SketchGestureTargetViewport) {
    const CGPoint focus = [pinch locationInView:self];
    _engine->zoomBy(static_cast<float>(pinch.scale), static_cast<float>(focus.x), static_cast<float>(focus.y));
    pinch.scale = 1;
  }
  [self updateGestureTarget];
}

- (void)handlePan:(UIPanGestureRecognizer*)pan {
  if (_engine != nullptr && pan.state == UIGestureRecognizerStateChanged) {
    const CGPoint translation = [pan translationInView:self];
    const float dx = static_cast<float>(translation.x);
    const float dy = static_cast<float>(translation.y);
    if (_gestureTarget == SketchGestureTargetRuler) {
      _engine->transformRulerBy(dx, dy, 0, 0, 0);
    } else {
      _engine->panBy(dx, dy);
    }
    [pan setTranslation:CGPointZero inView:self];
  }
  [self updateGestureTarget];
}

- (void)handleRotation:(UIRotationGestureRecognizer*)rotation {
  if (_engine != nullptr && rotation.state == UIGestureRecognizerStateChanged &&
      _gestureTarget == SketchGestureTargetRuler) {
    const CGPoint focus = [rotation locationInView:self];
    _engine->transformRulerBy(0, 0, static_cast<float>(rotation.rotation), static_cast<float>(focus.x),
                              static_cast<float>(focus.y));
    rotation.rotation = 0;
  }
  [self updateGestureTarget];
}

@end
