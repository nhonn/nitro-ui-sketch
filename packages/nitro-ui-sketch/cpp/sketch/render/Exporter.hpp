#pragma once

#include "sketch/model/Stroke.hpp"

#include <cstdint>
#include <memory>
#include <optional>
#include <string>

namespace tgfx {
class Data;
}

namespace sketch {

enum class ImageFormat { Png, Jpeg };

/** Encodes `rect` (default: stroke bounds) at `scale` pixels per point. Runs on any thread. */
std::shared_ptr<tgfx::Data> renderImage(const StrokeList& strokes, std::optional<Rect> rect, float scale,
                                        std::optional<uint32_t> background, ImageFormat format, int quality);
std::string renderSvg(const StrokeList& strokes, std::optional<Rect> rect, std::optional<uint32_t> background);
std::shared_ptr<tgfx::Data> renderPdf(const StrokeList& strokes, std::optional<Rect> rect,
                                      std::optional<uint32_t> background);

} // namespace sketch
