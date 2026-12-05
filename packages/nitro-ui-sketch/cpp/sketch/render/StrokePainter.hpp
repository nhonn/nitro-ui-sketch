#pragma once

#include "sketch/geometry/StrokeGeometry.hpp"
#include "sketch/model/Stroke.hpp"

#include "tgfx/core/Color.h"
#include "tgfx/core/Paint.h"
#include "tgfx/core/Path.h"

#include <span>

namespace tgfx {
class Canvas;
}

namespace sketch {

enum class PaintTarget { Raster, Vector };

/** `0xRRGGBBAA` with the alpha scaled by `alphaFactor`. */
tgfx::Color toColor(uint32_t rgba, float alphaFactor = 1);

/** Union outline of the discs and the hulls joining neighbours; every contour winds the same way. */
tgfx::Path outlinePath(std::span<const Disc> discs);

/** Alpha the ink applies on top of its colour's alpha. */
float inkAlpha(const Ink& ink);

/** Fill paint of an ink. `opaqueCoverage` forces alpha 1 for layers composited with `inkAlpha` later. */
tgfx::Paint inkPaint(const Ink& ink, PaintTarget target, bool opaqueCoverage);

void drawStroke(tgfx::Canvas* canvas, const Stroke& stroke, PaintTarget target);

} // namespace sketch
