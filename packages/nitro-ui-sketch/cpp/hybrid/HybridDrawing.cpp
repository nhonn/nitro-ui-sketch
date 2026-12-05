#include <NitroUiSketch/HybridDrawing.hpp>

#include "Conversions.hpp"
#include "sketch/engine/Platform.hpp"
#include "sketch/model/Serialization.hpp"
#include "sketch/render/Exporter.hpp"

#include "tgfx/core/Data.h"

#include <cmath>
#include <optional>

namespace margelo::nitro::nitrouisketch {

namespace {

std::optional<sketch::Rect> toSketch(const std::optional<Rect>& rect) {
  return rect.has_value() ? std::optional<sketch::Rect>(nitrouisketch::toSketch(*rect)) : std::nullopt;
}

std::optional<uint32_t> toSketchBackground(const std::optional<double>& color) {
  return color.has_value() ? std::optional<uint32_t>(toSketchColor(*color)) : std::nullopt;
}

ArrayBuffer wrap(std::shared_ptr<tgfx::Data> data) {
  auto* bytes = const_cast<uint8_t*>(data->bytes());
  const size_t size = data->size();
  return ArrayBuffer::wrap(bytes, size, [data = std::move(data)] {});
}

} // namespace

HybridDrawing::HybridDrawing() : HybridDrawing(std::make_shared<sketch::Drawing>()) {}

HybridDrawing::HybridDrawing(std::shared_ptr<sketch::Drawing> model)
    : _model(std::move(model)) {}

std::shared_ptr<HybridDrawingSpec> HybridDrawing::fromData(const ArrayBuffer& data) {
  auto strokes = sketch::deserialize(data.data(), data.size());
  return std::make_shared<HybridDrawing>(std::make_shared<sketch::Drawing>(std::move(strokes)));
}

double HybridDrawing::getStrokeCount() {
  return static_cast<double>(_model->strokes()->size());
}

Rect HybridDrawing::getBounds() {
  return fromSketch(_model->bounds());
}

bool HybridDrawing::getCanUndo() {
  return _model->canUndo();
}

bool HybridDrawing::getCanRedo() {
  return _model->canRedo();
}

std::vector<std::shared_ptr<HybridStrokeSpec>> HybridDrawing::getStrokes() {
  const auto strokes = _model->strokes();
  std::vector<std::shared_ptr<HybridStrokeSpec>> result;
  result.reserve(strokes->size());
  for (const auto& stroke : *strokes) result.push_back(fromSketch(stroke));
  return result;
}

std::shared_ptr<HybridStrokeSpec> HybridDrawing::addStroke(const Ink& ink, const std::vector<StrokePoint>& points) {
  std::vector<sketch::StrokePoint> converted;
  converted.reserve(points.size());
  for (const auto& point : points) converted.push_back(nitrouisketch::toSketch(point));
  auto stroke = sketch::Stroke::make(nitrouisketch::toSketch(ink), std::move(converted));
  _model->append(stroke);
  return fromSketch(stroke);
}

bool HybridDrawing::removeStroke(const std::shared_ptr<HybridStrokeSpec>& stroke) {
  return _model->remove(nitrouisketch::toSketch(stroke));
}

void HybridDrawing::clear() {
  _model->clear();
}

bool HybridDrawing::undo() {
  return _model->undo();
}

bool HybridDrawing::redo() {
  return _model->redo();
}

std::shared_ptr<HybridDrawingSpec> HybridDrawing::copy() {
  return std::make_shared<HybridDrawing>(_model->copy());
}

ArrayBuffer HybridDrawing::toData() {
  return ArrayBuffer::move(sketch::serialize(*_model->strokes()));
}

Promise<ArrayBuffer> HybridDrawing::toImage(const ImageExportOptions& options) {
  sketch::platform::attach();
  auto strokes = _model->strokes();
  const auto rect = toSketch(options.rect);
  const auto background = toSketchBackground(options.backgroundColor);
  const auto format = options.format == ImageFormat::JPEG ? sketch::ImageFormat::Jpeg : sketch::ImageFormat::Png;
  const float scale = static_cast<float>(options.scale);
  const int quality = std::isfinite(options.quality) ? static_cast<int>(options.quality) : 100;
  return Promise<ArrayBuffer>::async([strokes, rect, background, format, scale, quality] {
    return wrap(sketch::renderImage(*strokes, rect, scale, background, format, quality));
  });
}

Promise<std::string> HybridDrawing::toSvg(const VectorExportOptions& options) {
  sketch::platform::attach();
  auto strokes = _model->strokes();
  const auto rect = toSketch(options.rect);
  const auto background = toSketchBackground(options.backgroundColor);
  return Promise<std::string>::async([strokes, rect, background] { return sketch::renderSvg(*strokes, rect, background); });
}

Promise<ArrayBuffer> HybridDrawing::toPdf(const VectorExportOptions& options) {
  sketch::platform::attach();
  auto strokes = _model->strokes();
  const auto rect = toSketch(options.rect);
  const auto background = toSketchBackground(options.backgroundColor);
  return Promise<ArrayBuffer>::async([strokes, rect, background] { return wrap(sketch::renderPdf(*strokes, rect, background)); });
}

ListenerSubscription HybridDrawing::addOnChangeListener(const Callback<void()>& listener) {
  const uint32_t token = _model->addListener([listener] { listener.callAndForget(); });
  std::weak_ptr<sketch::Drawing> weak = _model;
  return ListenerSubscription(Callback<void()>::make([weak, token] {
    if (auto model = weak.lock()) model->removeListener(token);
  }));
}

} // namespace margelo::nitro::nitrouisketch
