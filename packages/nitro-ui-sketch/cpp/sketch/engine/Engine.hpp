#pragma once

#include "sketch/engine/Viewport.hpp"
#include "sketch/input/StrokeBuilder.hpp"
#include "sketch/input/TouchSample.hpp"
#include "sketch/model/Drawing.hpp"
#include "sketch/render/FrameState.hpp"

#include <cstdint>
#include <functional>
#include <memory>
#include <mutex>
#include <optional>
#include <span>
#include <utility>
#include <vector>

namespace tgfx {
class Window;
}

namespace sketch {

class CanvasRenderer;

enum class ToolKind { Ink, Eraser, Lasso };
enum class EraserMode { Stroke, Pixel };
enum class DrawingPolicy { AnyInput, StylusOnly };

struct Tool {
  ToolKind kind = ToolKind::Ink;
  Ink ink{InkType::Pen, 0x000000FF, 4};
  EraserMode eraserMode = EraserMode::Stroke;
  /** Eraser diameter in content points. */
  float eraserWidth = 16;
};

/**
 * One canvas: drawing, tool, viewport, selection and input handling on the main thread,
 * rendering on the platform's render thread. The two meet only in a mutex-guarded `FrameState`.
 */
class Engine final : public std::enable_shared_from_this<Engine> {
 public:
  /** Creates and registers an engine; destroy it on the main thread. */
  static std::shared_ptr<Engine> create();
  ~Engine();
  Engine(const Engine&) = delete;
  Engine& operator=(const Engine&) = delete;

  uint32_t id() const { return _id; }

  // Main thread: configuration.
  void setDrawing(std::shared_ptr<Drawing> drawing, std::shared_ptr<void> hostHandle);
  const std::shared_ptr<Drawing>& drawing() const { return _drawing; }
  const std::shared_ptr<void>& drawingHostHandle() const { return _drawingHost; }
  void setDrawingHostHandle(std::shared_ptr<void> hostHandle) { _drawingHost = std::move(hostHandle); }
  void setTool(const Tool& tool);
  void setDrawingPolicy(DrawingPolicy policy);
  DrawingPolicy drawingPolicy() const { return _policy; }
  bool fingerDraws() const { return _policy == DrawingPolicy::AnyInput; }
  /** Throws `std::invalid_argument` unless 0 < minimum <= maximum. */
  void setZoomLimits(float minimum, float maximum);
  float minimumZoom() const { return _minimumZoom; }
  float maximumZoom() const { return _maximumZoom; }
  void setContentSize(std::optional<Size> size);
  std::optional<Size> contentSize() const { return _contentSize; }
  Viewport viewport() const { return _viewport; }
  void setViewport(Viewport viewport);
  const StrokeList& selection() const { return _selection; }
  /** Keeps only strokes of the current drawing. */
  void setSelection(StrokeList strokes);
  void deleteSelection();
  void duplicateSelection();
  void setSelectionColor(uint32_t color);
  uint32_t addSelectionListener(std::function<void(size_t)> listener);
  uint32_t addViewportListener(std::function<void(const Viewport&)> listener);
  void removeListener(uint32_t token);

  // Main thread: input in view points.
  void touchBegan(const TouchSample& sample);
  void touchMoved(std::span<const TouchSample> samples, std::span<const TouchSample> predicted);
  void touchEnded(const TouchSample& sample);
  void touchCancelled();
  void beginViewportGesture();
  void zoomBy(float scale, float focusX, float focusY);
  void panBy(float dx, float dy);
  void endViewportGesture();
  void resize(float widthPoints, float heightPoints, float pixelRatio);

  // Any thread.
  void setWakeCallback(std::function<void()> wake);

  // Render thread.
  /** `nullptr` releases the GPU surfaces. */
  void setWindow(std::shared_ptr<tgfx::Window> window);
  void draw();

  struct Token {};
  explicit Engine(Token);

 private:
  enum class Mode { None, Ink, Erase, Marquee, Drag };

  Point toContent(const TouchSample& sample) const { return _viewport.toContent({sample.x, sample.y}); }
  Size effectiveContentSize() const;
  void applyViewport(Viewport viewport);
  void replaceSelection(StrokeList strokes);
  void onDrawingChanged();
  void erase(Point from, Point to);
  void cancelInteraction();
  void publish();

  uint32_t _id = 0;
  std::shared_ptr<Drawing> _drawing;
  std::shared_ptr<void> _drawingHost;
  uint32_t _drawingListener = 0;
  Tool _tool;
  DrawingPolicy _policy = DrawingPolicy::AnyInput;
  float _minimumZoom = 1;
  float _maximumZoom = 1;
  std::optional<Size> _contentSize;
  Size _viewSize;
  float _pixelRatio = 1;
  Viewport _viewport;
  StrokeList _selection;
  bool _gestureActive = false;

  Mode _mode = Mode::None;
  std::optional<StrokeBuilder> _builder;
  std::vector<StrokePoint> _predicted;
  uint64_t _liveGeneration = 0;
  Point _lastErase;
  std::vector<Point> _marquee;
  Point _dragStart;
  Point _dragTranslation;

  uint32_t _nextListenerToken = 1;
  std::vector<std::pair<uint32_t, std::function<void(size_t)>>> _selectionListeners;
  std::vector<std::pair<uint32_t, std::function<void(const Viewport&)>>> _viewportListeners;

  std::mutex _frameMutex;
  FrameState _frame;
  std::mutex _wakeMutex;
  std::function<void()> _wake;

  // Render thread only.
  std::shared_ptr<tgfx::Window> _window;
  std::unique_ptr<CanvasRenderer> _renderer;
};

} // namespace sketch
