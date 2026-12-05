#include "Conversions.hpp"

#include <NitroUiSketch/HybridStroke.hpp>

#include <cmath>
#include <stdexcept>

namespace margelo::nitro::nitrouisketch {

uint32_t toSketchColor(double color) {
  if (!(color >= 0 && color <= 4294967295.0) || std::trunc(color) != color) {
    throw std::invalid_argument("nitro-ui-sketch: colors must be 0xRRGGBBAA integers");
  }
  return static_cast<uint32_t>(color);
}

sketch::Ink toSketch(const Ink& ink) {
  sketch::InkType type = sketch::InkType::Pen;
  switch (ink.type) {
    case InkType::PEN:
      type = sketch::InkType::Pen;
      break;
    case InkType::MARKER:
      type = sketch::InkType::Marker;
      break;
    case InkType::PENCIL:
      type = sketch::InkType::Pencil;
      break;
    case InkType::MONOLINE:
      type = sketch::InkType::Monoline;
      break;
    case InkType::FOUNTAINPEN:
      type = sketch::InkType::FountainPen;
      break;
    case InkType::WATERCOLOR:
      type = sketch::InkType::Watercolor;
      break;
    case InkType::CRAYON:
      type = sketch::InkType::Crayon;
      break;
  }
  return sketch::Ink{type, toSketchColor(ink.color), static_cast<float>(ink.width)};
}

Ink fromSketch(const sketch::Ink& ink) {
  InkType type = InkType::PEN;
  switch (ink.type) {
    case sketch::InkType::Pen:
      type = InkType::PEN;
      break;
    case sketch::InkType::Marker:
      type = InkType::MARKER;
      break;
    case sketch::InkType::Pencil:
      type = InkType::PENCIL;
      break;
    case sketch::InkType::Monoline:
      type = InkType::MONOLINE;
      break;
    case sketch::InkType::FountainPen:
      type = InkType::FOUNTAINPEN;
      break;
    case sketch::InkType::Watercolor:
      type = InkType::WATERCOLOR;
      break;
    case sketch::InkType::Crayon:
      type = InkType::CRAYON;
      break;
  }
  return Ink(type, static_cast<double>(ink.color), static_cast<double>(ink.width));
}

sketch::StrokePoint toSketch(const StrokePoint& p) {
  return sketch::StrokePoint{static_cast<float>(p.x),     static_cast<float>(p.y),       static_cast<float>(p.timeOffset),
                             static_cast<float>(p.size),  static_cast<float>(p.force),   static_cast<float>(p.azimuth),
                             static_cast<float>(p.altitude)};
}

StrokePoint fromSketch(const sketch::StrokePoint& p) {
  return StrokePoint(p.x, p.y, p.timeOffset, p.size, p.force, p.azimuth, p.altitude);
}

sketch::Rect toSketch(const Rect& rect) {
  return sketch::Rect{static_cast<float>(rect.x), static_cast<float>(rect.y), static_cast<float>(rect.width),
                      static_cast<float>(rect.height)};
}

Rect fromSketch(const sketch::Rect& rect) {
  return Rect(rect.x, rect.y, rect.width, rect.height);
}

sketch::Size toSketch(const Size& size) {
  return sketch::Size{static_cast<float>(size.width), static_cast<float>(size.height)};
}

Size fromSketch(const sketch::Size& size) {
  return Size(size.width, size.height);
}

sketch::Viewport toSketch(const Viewport& viewport) {
  return sketch::Viewport{static_cast<float>(viewport.zoom), static_cast<float>(viewport.x),
                          static_cast<float>(viewport.y)};
}

Viewport fromSketch(const sketch::Viewport& viewport) {
  return Viewport(viewport.zoom, viewport.x, viewport.y);
}

sketch::EraserMode toSketch(EraserMode mode) {
  return mode == EraserMode::PIXEL ? sketch::EraserMode::Pixel : sketch::EraserMode::Stroke;
}

sketch::DrawingPolicy toSketch(DrawingPolicy policy) {
  return policy == DrawingPolicy::STYLUSONLY ? sketch::DrawingPolicy::StylusOnly : sketch::DrawingPolicy::AnyInput;
}

DrawingPolicy fromSketch(sketch::DrawingPolicy policy) {
  return policy == sketch::DrawingPolicy::StylusOnly ? DrawingPolicy::STYLUSONLY : DrawingPolicy::ANYINPUT;
}

const sketch::StrokeRef& toSketch(const std::shared_ptr<HybridStrokeSpec>& stroke) {
  auto* hybrid = dynamic_cast<HybridStroke*>(stroke.get());
  if (hybrid == nullptr) {
    throw std::invalid_argument("nitro-ui-sketch: expected a Stroke created by nitro-ui-sketch");
  }
  return hybrid->stroke();
}

std::shared_ptr<HybridStrokeSpec> fromSketch(const sketch::StrokeRef& stroke) {
  return std::make_shared<HybridStroke>(stroke);
}

} // namespace margelo::nitro::nitrouisketch
