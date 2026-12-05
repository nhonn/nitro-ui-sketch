#pragma once

#include "sketch/render/FrameState.hpp"

#include <memory>

namespace tgfx {
class Context;
class Matrix;
class Surface;
class Window;
} // namespace tgfx

namespace sketch {

/** Draws frames into a window. Render thread only. */
class CanvasRenderer final {
 public:
  CanvasRenderer();
  ~CanvasRenderer();

  void render(const std::shared_ptr<tgfx::Window>& window, const FrameState& frame);
  /** Drops every GPU surface under the window's device lock. */
  void release(const std::shared_ptr<tgfx::Window>& window);

 private:
  void dropSurfaces();
  void updateCommitted(tgfx::Context* context, const FrameState& frame);
  void updateLive(tgfx::Context* context, const FrameState& frame);
  void drawOverlays(tgfx::Surface* target, const FrameState& frame);

  int _width = 0;
  int _height = 0;
  std::shared_ptr<tgfx::Surface> _surface;
  std::shared_ptr<tgfx::Surface> _committed;
  std::shared_ptr<tgfx::Surface> _live;

  bool _cacheValid = false;
  std::shared_ptr<const StrokeList> _cachedStrokes;
  StrokeList _cachedDragged;
  Viewport _cacheViewport;

  uint64_t _liveGeneration = 0;
  size_t _liveDrawnSpans = 0;
  bool _liveHasContent = false;
  Viewport _liveViewport;
};

} // namespace sketch
