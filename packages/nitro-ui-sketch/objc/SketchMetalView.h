#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/// The ink canvas surface: a CAMetalLayer view that owns one engine, its render queue and its touches.
@interface SketchMetalView : UIView

/// Token for `CanvasController.forEngine`; 0 after `releaseEngine`.
@property(nonatomic, readonly) uint32_t engineId;

/// Main thread. Stops the display link, frees the GPU surface and destroys the engine. Idempotent.
- (void)releaseEngine;

@end

NS_ASSUME_NONNULL_END
