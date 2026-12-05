#pragma once

#include <NitroUiSketch/HybridCanvasControllerSpec.hpp>

#include <memory>

namespace sketch {
class Engine;
}

namespace margelo::nitro::nitrouisketch {

/**
 * JavaScript controller of one canvas engine. Holds the engine weakly: the native view owns it,
 * and calls after the view is gone throw.
 */
class HybridCanvasController final : public HybridCanvasControllerSpec {
 public:
  explicit HybridCanvasController(const std::shared_ptr<sketch::Engine>& engine);

  static std::shared_ptr<HybridCanvasControllerSpec> forEngine(double engineId);

  std::shared_ptr<HybridDrawingSpec> getDrawing() override;
  void setDrawing(const std::shared_ptr<HybridDrawingSpec>& drawing) override;
  DrawingPolicy getDrawingPolicy() override;
  void setDrawingPolicy(DrawingPolicy drawingPolicy) override;
  double getMinimumZoom() override;
  void setMinimumZoom(double minimumZoom) override;
  double getMaximumZoom() override;
  void setMaximumZoom(double maximumZoom) override;
  std::optional<Size> getContentSize() override;
  void setContentSize(const std::optional<Size>& contentSize) override;
  bool getRulerActive() override;
  void setRulerActive(bool rulerActive) override;
  Viewport getViewport() override;
  double getSelectedStrokeCount() override;

  void setInkingTool(const Ink& ink) override;
  void setEraserTool(EraserMode mode, double width) override;
  void setLassoTool() override;
  void setViewport(const Viewport& viewport) override;
  std::vector<std::shared_ptr<HybridStrokeSpec>> getSelection() override;
  void setSelection(const std::vector<std::shared_ptr<HybridStrokeSpec>>& strokes) override;
  void deleteSelection() override;
  void duplicateSelection() override;
  void setSelectionColor(double color) override;
  ListenerSubscription addOnSelectionChangeListener(
      const Callback<void(double /* selectedStrokeCount */)>& listener) override;
  ListenerSubscription addOnViewportChangeListener(
      const Callback<void(const Viewport& /* viewport */)>& listener) override;
  ListenerSubscription addOnTouchDownListener(const Callback<void()>& listener) override;

 private:
  std::shared_ptr<sketch::Engine> engine() const;

  std::weak_ptr<sketch::Engine> _engine;
};

} // namespace margelo::nitro::nitrouisketch
