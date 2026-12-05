#include "sketch/render/Exporter.hpp"

#include "sketch/render/GpuDevice.hpp"
#include "sketch/render/StrokePainter.hpp"

#include "tgfx/core/Buffer.h"
#include "tgfx/core/Canvas.h"
#include "tgfx/core/ColorSpace.h"
#include "tgfx/core/Data.h"
#include "tgfx/core/ImageCodec.h"
#include "tgfx/core/ImageInfo.h"
#include "tgfx/core/Pixmap.h"
#include "tgfx/core/Surface.h"
#include "tgfx/core/WriteStream.h"
#include "tgfx/gpu/Context.h"
#include "tgfx/pdf/PDFDocument.h"
#include "tgfx/pdf/PDFMetadata.h"
#include "tgfx/svg/SVGExporter.h"

#include <algorithm>
#include <cmath>
#include <stdexcept>

namespace sketch {

namespace {

constexpr double kMaxDimension = 8192;

Rect resolveRect(const StrokeList& strokes, std::optional<Rect> rect) {
  const Rect area = rect.value_or(boundsOf(strokes));
  if (!(area.width > 0) || !(area.height > 0)) {
    throw std::invalid_argument("nitro-ui-sketch: export needs a rect with a positive size");
  }
  return area;
}

void drawContent(tgfx::Canvas* canvas, const StrokeList& strokes, const Rect& area, PaintTarget target) {
  canvas->translate(-area.x, -area.y);
  for (const auto& stroke : strokes) {
    if (stroke->bounds().intersects(area)) {
      drawStroke(canvas, *stroke, target);
    }
  }
}

} // namespace

std::shared_ptr<tgfx::Data> renderImage(const StrokeList& strokes, std::optional<Rect> rect, float scale,
                                        std::optional<uint32_t> background, ImageFormat format, int quality) {
  const Rect area = resolveRect(strokes, rect);
  if (!std::isfinite(scale) || !(scale > 0)) {
    throw std::invalid_argument("nitro-ui-sketch: export scale must be above zero");
  }
  const double pixelWidth = std::ceil(static_cast<double>(area.width) * scale);
  const double pixelHeight = std::ceil(static_cast<double>(area.height) * scale);
  if (pixelWidth > kMaxDimension || pixelHeight > kMaxDimension) {
    throw std::invalid_argument("nitro-ui-sketch: export is capped at 8192 pixels on a side");
  }
  const int width = static_cast<int>(pixelWidth);
  const int height = static_cast<int>(pixelHeight);

  OffscreenContext locked;
  auto* context = locked.get();
  const auto& space = tgfx::ColorSpace::SRGB();
  auto surface = tgfx::Surface::Make(context, width, height, false, 1, false, 0, space);
  if (surface == nullptr) {
    throw std::runtime_error("nitro-ui-sketch: could not allocate a GPU surface for the export");
  }
  auto* canvas = surface->getCanvas();
  uint32_t fill = 0x00000000;
  if (background.has_value()) {
    fill = *background;
  } else if (format == ImageFormat::Jpeg) {
    fill = 0xFFFFFFFF;
  }
  canvas->clear(toColor(fill));
  canvas->scale(scale, scale);
  drawContent(canvas, strokes, area, PaintTarget::Raster);
  context->flushAndSubmit(true);

  const auto info =
      tgfx::ImageInfo::Make(width, height, tgfx::ColorType::RGBA_8888, tgfx::AlphaType::Premultiplied, 0, space);
  tgfx::Buffer pixels(info.byteSize());
  if (pixels.isEmpty() || !surface->readPixels(info, pixels.data())) {
    throw std::runtime_error("nitro-ui-sketch: could not read the rendered pixels back");
  }
  const auto encodedFormat = format == ImageFormat::Png ? tgfx::EncodedFormat::PNG : tgfx::EncodedFormat::JPEG;
  auto data = tgfx::ImageCodec::Encode(tgfx::Pixmap(info, pixels.data()), encodedFormat, std::clamp(quality, 0, 100));
  if (data == nullptr || data->empty()) {
    throw std::runtime_error("nitro-ui-sketch: could not encode the image");
  }
  return data;
}

std::string renderSvg(const StrokeList& strokes, std::optional<Rect> rect, std::optional<uint32_t> background) {
  const Rect area = resolveRect(strokes, rect);
  OffscreenContext locked;
  auto stream = tgfx::MemoryWriteStream::Make();
  auto exporter = tgfx::SVGExporter::Make(stream, locked.get(), tgfx::Rect::MakeWH(area.width, area.height));
  if (exporter == nullptr) {
    throw std::runtime_error("nitro-ui-sketch: could not create the SVG exporter");
  }
  auto* canvas = exporter->getCanvas();
  if (background.has_value()) {
    canvas->drawColor(toColor(*background));
  }
  drawContent(canvas, strokes, area, PaintTarget::Vector);
  exporter->close();
  return stream->readString();
}

std::shared_ptr<tgfx::Data> renderPdf(const StrokeList& strokes, std::optional<Rect> rect,
                                      std::optional<uint32_t> background) {
  const Rect area = resolveRect(strokes, rect);
  OffscreenContext locked;
  auto stream = tgfx::MemoryWriteStream::Make();
  auto document = tgfx::PDFDocument::Make(stream, locked.get(), tgfx::PDFMetadata{});
  if (document == nullptr) {
    throw std::runtime_error("nitro-ui-sketch: could not create the PDF document");
  }
  auto* canvas = document->beginPage(area.width, area.height);
  if (canvas == nullptr) {
    throw std::runtime_error("nitro-ui-sketch: could not start the PDF page");
  }
  if (background.has_value()) {
    canvas->drawColor(toColor(*background));
  }
  drawContent(canvas, strokes, area, PaintTarget::Vector);
  document->endPage();
  document->close();
  auto data = stream->readData();
  if (data == nullptr || data->empty()) {
    throw std::runtime_error("nitro-ui-sketch: could not write the PDF");
  }
  return data;
}

} // namespace sketch
