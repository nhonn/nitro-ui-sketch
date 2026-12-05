#pragma once

#include "sketch/geometry/StrokeGeometry.hpp"
#include "sketch/model/Stroke.hpp"

#include "tgfx/core/Color.h"
#include "tgfx/core/ImageFilter.h"
#include "tgfx/core/Paint.h"
#include "tgfx/core/Path.h"

#include <memory>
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

/**
 * Fill paint of an ink, textured on raster targets.
 * `opaqueCoverage` forces alpha 1 for layers composited with `inkAlpha` later.
 */
tgfx::Paint inkPaint(const Ink& ink, PaintTarget target, bool opaqueCoverage);

/**
 * Filter applied to a whole raster stroke, or null: watercolour's soft edges. `deviceScale` is content to device pixels;
 * tgfx runs image filters in device space. Live strokes apply it to their composited layer.
 */
std::shared_ptr<tgfx::ImageFilter> inkFilter(const Ink& ink, float deviceScale);

/** Draws a committed stroke with the canvas matrix mapping content to device pixels. */
void drawStroke(tgfx::Canvas* canvas, const Stroke& stroke, PaintTarget target);

} // namespace sketch
