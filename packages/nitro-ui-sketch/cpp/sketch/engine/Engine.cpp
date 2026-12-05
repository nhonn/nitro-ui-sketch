#include "sketch/engine/Engine.hpp"

#include "sketch/engine/EngineRegistry.hpp"
#include "sketch/geometry/Eraser.hpp"
#include "sketch/geometry/Lasso.hpp"
#include "sketch/geometry/Polyline.hpp"
#include "sketch/render/CanvasRenderer.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>
#include <stdexcept>
#include <unordered_set>

namespace sketch {

namespace {

constexpr float kLassoGrabSlop = 12;
constexpr float kDuplicateOffset = 16;
constexpr float kMinimumLassoArea = 16;

} // namespace

Engine::Engine(Token) : _drawing(std::make_shared<Drawing>()), _renderer(std::make_unique<CanvasRenderer>()) {}

std::shared_ptr<Engine> Engine::create() {
  auto engine = std::make_shared<Engine>(Token{});
  engine->_id = EngineRegistry::add(engine);
  std::weak_ptr<Engine> weak = engine;
  engine->_drawingListener = engine->_drawing->addListener([weak] {
    if (auto self = weak.lock()) self->onDrawingChanged();
  });
  engine->publish();
  return engine;
}

Engine::~Engine() {
  EngineRegistry::remove(_id);
  _drawing->removeListener(_drawingListener);
}

// MARK: Configuration

void Engine::setDrawing(std::shared_ptr<Drawing> drawing, std::shared_ptr<void> hostHandle) {
  _drawingHost = std::move(hostHandle);
  if (drawing == _drawing) {
    return;
  }
  cancelInteraction();
  _drawing->removeListener(_drawingListener);
  _drawing = std::move(drawing);
  std::weak_ptr<Engine> weak = weak_from_this();
  _drawingListener = _drawing->addListener([weak] {
    if (auto self = weak.lock()) self->onDrawingChanged();
  });
  replaceSelection({});
  publish();
}

void Engine::setTool(const Tool& tool) {
  cancelInteraction();
  _tool = tool;
  if (tool.kind != ToolKind::Lasso) {
    replaceSelection({});
  }
  publish();
}

void Engine::setDrawingPolicy(DrawingPolicy policy) {
  _policy = policy;
}

void Engine::setZoomLimits(float minimum, float maximum) {
  if (!(minimum > 0) || !(minimum <= maximum) || !std::isfinite(maximum)) {
    throw std::invalid_argument("nitro-ui-sketch: zoom limits must satisfy 0 < minimum <= maximum");
  }
  _minimumZoom = minimum;
  _maximumZoom = maximum;
  applyViewport(_viewport);
}

void Engine::setContentSize(std::optional<Size> size) {
  _contentSize = size;
  applyViewport(_viewport);
}

void Engine::setViewport(Viewport viewport) {
  applyViewport(viewport);
}

Size Engine::effectiveContentSize() const {
  return _contentSize.value_or(_viewSize);
}

void Engine::applyViewport(Viewport viewport) {
  const Viewport clamped = clampViewport(viewport, _viewSize, effectiveContentSize(), _minimumZoom, _maximumZoom);
  if (clamped == _viewport) {
    return;
  }
  _viewport = clamped;
  publish();
  const auto listeners = _viewportListeners;
  for (const auto& [token, listener] : listeners) {
    listener(_viewport);
  }
}

// MARK: Selection

void Engine::replaceSelection(StrokeList strokes) {
  const bool countChanged = strokes.size() != _selection.size();
  _selection = std::move(strokes);
  publish();
  if (countChanged) {
    const size_t count = _selection.size();
    const auto listeners = _selectionListeners;
    for (const auto& [token, listener] : listeners) {
      listener(count);
    }
  }
}

void Engine::setSelection(StrokeList strokes) {
  const auto current = _drawing->strokes();
  std::unordered_set<const Stroke*> present;
  for (const auto& stroke : *current) present.insert(stroke.get());
  std::unordered_set<const Stroke*> seen;
  StrokeList kept;
  for (auto& stroke : strokes) {
    if (stroke != nullptr && present.contains(stroke.get()) && seen.insert(stroke.get()).second) {
      kept.push_back(std::move(stroke));
    }
  }
  replaceSelection(std::move(kept));
}

void Engine::deleteSelection() {
  if (_selection.empty()) return;
  const StrokeList removed = _selection;
  replaceSelection({});
  _drawing->replace(removed, {});
}

void Engine::duplicateSelection() {
  if (_selection.empty()) return;
  StrokeList copies;
  copies.reserve(_selection.size());
  for (const auto& stroke : _selection) copies.push_back(stroke->translated(kDuplicateOffset, kDuplicateOffset));
  _selection = copies;
  _drawing->replace({}, copies);
}

void Engine::setSelectionColor(uint32_t color) {
  if (_selection.empty()) return;
  const StrokeList original = _selection;
  StrokeList recoloured;
  recoloured.reserve(original.size());
  for (const auto& stroke : original) {
    Ink ink = stroke->ink();
    ink.color = color;
    recoloured.push_back(stroke->withInk(ink));
  }
  _selection = recoloured;
  _drawing->replace(original, recoloured);
}

uint32_t Engine::addSelectionListener(std::function<void(size_t)> listener) {
  const uint32_t token = _nextListenerToken++;
  _selectionListeners.emplace_back(token, std::move(listener));
  return token;
}

uint32_t Engine::addViewportListener(std::function<void(const Viewport&)> listener) {
  const uint32_t token = _nextListenerToken++;
  _viewportListeners.emplace_back(token, std::move(listener));
  return token;
}

uint32_t Engine::addTouchDownListener(std::function<void()> listener) {
  const uint32_t token = _nextListenerToken++;
  _touchDownListeners.emplace_back(token, std::move(listener));
  return token;
}

void Engine::removeListener(uint32_t token) {
  std::erase_if(_selectionListeners, [token](const auto& entry) { return entry.first == token; });
  std::erase_if(_viewportListeners, [token](const auto& entry) { return entry.first == token; });
  std::erase_if(_touchDownListeners, [token](const auto& entry) { return entry.first == token; });
}

void Engine::onDrawingChanged() {
  if (!_selection.empty()) {
    const auto current = _drawing->strokes();
    std::unordered_set<const Stroke*> present;
    for (const auto& stroke : *current) present.insert(stroke.get());
    StrokeList kept;
    for (const auto& stroke : _selection) {
      if (present.contains(stroke.get())) kept.push_back(stroke);
    }
    if (kept.size() != _selection.size()) {
      replaceSelection(std::move(kept));
      return;
    }
  }
  publish();
}

// MARK: Input

void Engine::erase(Point from, Point to) {
  const float radius = _tool.eraserWidth / 2;
  const auto current = _drawing->strokes();
  const StrokeList hits = hitStrokes(*current, from, to, radius);
  if (hits.empty()) return;
  if (_tool.eraserMode == EraserMode::Stroke) {
    _drawing->replace(hits, {});
    return;
  }
  for (const auto& stroke : hits) {
    auto split = splitStroke(stroke, from, to, radius);
    if (split.changed) {
      _drawing->replace({stroke}, split.pieces);
    }
  }
}

void Engine::touchDown() {
  const auto listeners = _touchDownListeners;
  for (const auto& [token, listener] : listeners) {
    listener();
  }
}

void Engine::touchBegan(const TouchSample& sample) {
  cancelInteraction();
  const Point content = toContent(sample);
  switch (_tool.kind) {
    case ToolKind::Ink:
      _strokeRulerOffset = _rulerActive ? _ruler.snapOffset({sample.x, sample.y}, _tool.ink.width * _viewport.zoom / 2)
                                        : std::nullopt;
      _builder.emplace(_tool.ink);
      _builder->add(sample, inkPosition(sample));
      _predicted.clear();
      _mode = Mode::Ink;
      ++_liveGeneration;
      break;
    case ToolKind::Eraser:
      _mode = Mode::Erase;
      _drawing->beginTransaction();
      _lastErase = content;
      erase(content, content);
      break;
    case ToolKind::Lasso:
      if (!_selection.empty() && boundsOf(_selection).inflate(kLassoGrabSlop).contains(content)) {
        _mode = Mode::Drag;
        _dragStart = content;
        _dragTranslation = {};
      } else {
        replaceSelection({});
        _mode = Mode::Marquee;
        _marquee = {content};
      }
      break;
  }
  publish();
}

void Engine::touchMoved(std::span<const TouchSample> samples, std::span<const TouchSample> predicted) {
  switch (_mode) {
    case Mode::None:
      return;
    case Mode::Ink:
      for (const auto& sample : samples) _builder->add(sample, inkPosition(sample));
      _predicted.clear();
      for (const auto& sample : predicted) _predicted.push_back(_builder->preview(sample, inkPosition(sample)));
      break;
    case Mode::Erase:
      for (const auto& sample : samples) {
        const Point content = toContent(sample);
        erase(_lastErase, content);
        _lastErase = content;
      }
      break;
    case Mode::Marquee:
      for (const auto& sample : samples) {
        const Point content = toContent(sample);
        if (distance(content, _marquee.back()) >= 1) _marquee.push_back(content);
      }
      break;
    case Mode::Drag:
      if (!samples.empty()) {
        const Point content = toContent(samples.back());
        _dragTranslation = {content.x - _dragStart.x, content.y - _dragStart.y};
      }
      break;
  }
  publish();
}

void Engine::touchEnded(const TouchSample& sample) {
  const Mode mode = _mode;
  if (mode == Mode::None) return;
  touchMoved(std::span<const TouchSample>(&sample, 1), {});
  _mode = Mode::None;
  switch (mode) {
    case Mode::None:
      break;
    case Mode::Ink: {
      auto points = _builder->points();
      const Ink ink = _builder->ink();
      _builder.reset();
      _predicted.clear();
      _strokeRulerOffset.reset();
      ++_liveGeneration;
      _drawing->append(Stroke::make(ink, std::move(points)));
      break;
    }
    case Mode::Erase:
      _drawing->endTransaction();
      break;
    case Mode::Marquee: {
      const auto polygon = std::move(_marquee);
      _marquee.clear();
      if (polygon.size() >= 3 && polygonArea(polygon) >= kMinimumLassoArea) {
        replaceSelection(strokesInside(*_drawing->strokes(), polygon));
      }
      break;
    }
    case Mode::Drag: {
      const Point translation = _dragTranslation;
      _dragTranslation = {};
      if (translation.x != 0 || translation.y != 0) {
        const StrokeList original = _selection;
        StrokeList moved;
        moved.reserve(original.size());
        for (const auto& stroke : original) moved.push_back(stroke->translated(translation.x, translation.y));
        _selection = moved;
        _drawing->replace(original, moved);
      }
      break;
    }
  }
  publish();
}

void Engine::cancelInteraction() {
  const Mode mode = _mode;
  _mode = Mode::None;
  switch (mode) {
    case Mode::None:
      return;
    case Mode::Ink:
      _builder.reset();
      _predicted.clear();
      _strokeRulerOffset.reset();
      ++_liveGeneration;
      break;
    case Mode::Erase:
      _drawing->endTransaction();
      break;
    case Mode::Marquee:
      _marquee.clear();
      break;
    case Mode::Drag:
      _dragTranslation = {};
      break;
  }
}

void Engine::touchCancelled() {
  cancelInteraction();
  publish();
}

void Engine::beginViewportGesture() {
  _gestureActive = true;
  publish();
}

void Engine::zoomBy(float scale, float focusX, float focusY) {
  if (!std::isfinite(scale) || !(scale > 0)) return;
  const float target = std::clamp(_viewport.zoom * scale, _minimumZoom, _maximumZoom);
  applyViewport(zoomAbout(_viewport, target / _viewport.zoom, {focusX, focusY}));
}

void Engine::panBy(float dx, float dy) {
  Viewport next = _viewport;
  next.x -= dx / _viewport.zoom;
  next.y -= dy / _viewport.zoom;
  applyViewport(next);
}

void Engine::endViewportGesture() {
  _gestureActive = false;
  publish();
}

void Engine::resize(float widthPoints, float heightPoints, float pixelRatio) {
  _viewSize = {std::max(widthPoints, 0.0f), std::max(heightPoints, 0.0f)};
  _pixelRatio = pixelRatio > 0 ? pixelRatio : 1;
  fitRuler();
  // Re-clamp against the new size; `applyViewport` publishes only on change, so publish too.
  applyViewport(_viewport);
  publish();
}

// MARK: Ruler

Point Engine::inkPosition(const TouchSample& sample) const {
  const Point view{sample.x, sample.y};
  return _viewport.toContent(_strokeRulerOffset.has_value() ? _ruler.project(view, *_strokeRulerOffset) : view);
}

void Engine::fitRuler() {
  if (!_rulerActive || _viewSize.width <= 0 || _viewSize.height <= 0) return;
  if (!_rulerPlaced) {
    _rulerPlaced = true;
    _ruler = {{_viewSize.width / 2, _viewSize.height / 2}, -std::numbers::pi_v<float> / 4};
    return;
  }
  _ruler.center = {std::clamp(_ruler.center.x, 0.0f, _viewSize.width),
                   std::clamp(_ruler.center.y, 0.0f, _viewSize.height)};
}

void Engine::setRulerActive(bool active) {
  if (active == _rulerActive) return;
  cancelInteraction();
  _rulerActive = active;
  fitRuler();
  publish();
}

bool Engine::rulerContains(float x, float y) const {
  return _rulerActive && _ruler.contains({x, y});
}

void Engine::beginRulerGesture() {
  _rulerGestureAngle = _ruler.angle;
}

void Engine::transformRulerBy(float dx, float dy, float rotation, float focusX, float focusY) {
  if (!_rulerActive || !std::isfinite(dx) || !std::isfinite(dy) || !std::isfinite(rotation)) return;
  _rulerGestureAngle += rotation;
  const float turn = snapRulerAngle(_rulerGestureAngle) - _ruler.angle;
  _ruler = _ruler.transformed(dx, dy, turn, {focusX, focusY});
  fitRuler();
  publish();
}

// MARK: Rendering

void Engine::setWakeCallback(std::function<void()> wake) {
  std::lock_guard<std::mutex> guard(_wakeMutex);
  _wake = std::move(wake);
}

void Engine::publish() {
  {
    std::lock_guard<std::mutex> guard(_frameMutex);
    FrameState& frame = _frame;
    frame.strokes = _drawing->strokes();
    frame.viewport = _viewport;
    frame.gestureActive = _gestureActive;
    frame.viewSize = _viewSize;
    frame.pixelRatio = _pixelRatio;
    frame.liveActive = _mode == Mode::Ink && _builder.has_value();
    frame.liveGeneration = _liveGeneration;
    if (frame.liveActive) {
      frame.liveInk = _builder->ink();
      frame.livePoints = _builder->points();
      frame.predictedPoints = _predicted;
    } else {
      frame.livePoints.clear();
      frame.predictedPoints.clear();
    }
    if (_mode == Mode::Marquee) {
      frame.marquee = _marquee;
    } else {
      frame.marquee.clear();
    }
    frame.selectionBounds = _selection.empty() ? std::nullopt : std::optional<Rect>(boundsOf(_selection));
    if (_mode == Mode::Erase) {
      frame.eraserCursor = Disc{_lastErase, _tool.eraserWidth / 2};
    } else {
      frame.eraserCursor.reset();
    }
    if (_mode == Mode::Drag) {
      frame.dragged = _selection;
      frame.dragTranslation = _dragTranslation;
    } else {
      frame.dragged.clear();
      frame.dragTranslation = {};
    }
    frame.ruler = _rulerActive && _rulerPlaced ? std::optional<Ruler>(_ruler) : std::nullopt;
  }
  std::function<void()> wake;
  {
    std::lock_guard<std::mutex> guard(_wakeMutex);
    wake = _wake;
  }
  if (wake) wake();
}

void Engine::setWindow(std::shared_ptr<tgfx::Window> window) {
  _renderer->release(_window);
  _window = std::move(window);
}

void Engine::draw() {
  if (_window == nullptr) return;
  FrameState frame;
  {
    std::lock_guard<std::mutex> guard(_frameMutex);
    frame = _frame;
  }
  _renderer->render(_window, frame);
}

} // namespace sketch
