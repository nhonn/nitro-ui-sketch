#pragma once

#include <NitroUiSketch/HybridDrawingSpec.hpp>

#include "sketch/model/Drawing.hpp"

#include <memory>

namespace margelo::nitro::nitrouisketch {

/** JavaScript handle of a `sketch::Drawing`. Main thread only, except for the export promises. */
class HybridDrawing final : public HybridDrawingSpec {
 public:
  HybridDrawing();
  explicit HybridDrawing(std::shared_ptr<sketch::Drawing> model);

  static std::shared_ptr<HybridDrawingSpec> fromData(const ArrayBuffer& data);

  double getStrokeCount() override;
  Rect getBounds() override;
  bool getCanUndo() override;
  bool getCanRedo() override;
  std::vector<std::shared_ptr<HybridStrokeSpec>> getStrokes() override;
  std::shared_ptr<HybridStrokeSpec> addStroke(const Ink& ink, const std::vector<StrokePoint>& points) override;
  bool removeStroke(const std::shared_ptr<HybridStrokeSpec>& stroke) override;
  void clear() override;
  bool undo() override;
  bool redo() override;
  std::shared_ptr<HybridDrawingSpec> copy() override;
  ArrayBuffer toData() override;
  Promise<ArrayBuffer> toImage(const ImageExportOptions& options) override;
  Promise<std::string> toSvg(const VectorExportOptions& options) override;
  Promise<ArrayBuffer> toPdf(const VectorExportOptions& options) override;
  ListenerSubscription addOnChangeListener(const Callback<void()>& listener) override;

  const std::shared_ptr<sketch::Drawing>& model() const { return _model; }

 private:
  std::shared_ptr<sketch::Drawing> _model;
};

} // namespace margelo::nitro::nitrouisketch
