#pragma once

#include <NitroUiSketch/DrawingPolicy.hpp>
#include <NitroUiSketch/EraserMode.hpp>
#include <NitroUiSketch/HybridStrokeSpec.hpp>
#include <NitroUiSketch/Ink.hpp>
#include <NitroUiSketch/Rect.hpp>
#include <NitroUiSketch/Size.hpp>
#include <NitroUiSketch/StrokePoint.hpp>
#include <NitroUiSketch/Viewport.hpp>

#include "sketch/engine/Engine.hpp"
#include "sketch/model/Stroke.hpp"

#include <cstdint>
#include <memory>

namespace margelo::nitro::nitrouisketch {

/** Throws `std::invalid_argument` unless `color` is an integer in 0...0xFFFFFFFF. */
uint32_t toSketchColor(double color);

sketch::Ink toSketch(const Ink& ink);
Ink fromSketch(const sketch::Ink& ink);

sketch::StrokePoint toSketch(const StrokePoint& point);
StrokePoint fromSketch(const sketch::StrokePoint& point);

sketch::Rect toSketch(const Rect& rect);
Rect fromSketch(const sketch::Rect& rect);

sketch::Size toSketch(const Size& size);
Size fromSketch(const sketch::Size& size);

sketch::Viewport toSketch(const Viewport& viewport);
Viewport fromSketch(const sketch::Viewport& viewport);

sketch::EraserMode toSketch(EraserMode mode);

sketch::DrawingPolicy toSketch(DrawingPolicy policy);
DrawingPolicy fromSketch(sketch::DrawingPolicy policy);

/** The stroke behind a JavaScript `Stroke`; throws for objects not created by this library. */
const sketch::StrokeRef& toSketch(const std::shared_ptr<HybridStrokeSpec>& stroke);
std::shared_ptr<HybridStrokeSpec> fromSketch(const sketch::StrokeRef& stroke);

} // namespace margelo::nitro::nitrouisketch
