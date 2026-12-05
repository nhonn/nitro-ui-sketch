#include "sketch/render/StrokePainter.hpp"

#include "tgfx/core/Canvas.h"
#include "tgfx/core/MaskFilter.h"
#include "tgfx/core/Shader.h"

#include <cmath>

namespace sketch {

namespace {

float signedArea(const tgfx::Point (&quad)[4]) {
  float twice = 0;
  for (int i = 0; i < 4; ++i) {
    const tgfx::Point& a = quad[i];
    const tgfx::Point& b = quad[(i + 1) % 4];
    twice += a.x * b.y - b.x * a.y;
  }
  return twice / 2;
}

/** Adds the hull between two discs along their outer tangents, clockwise in y-down space like `addOval`. */
void addHull(tgfx::Path& path, const Disc& a, const Disc& b) {
  const float dx = b.center.x - a.center.x;
  const float dy = b.center.y - a.center.y;
  const float d = std::hypot(dx, dy);
  if (d <= std::abs(a.radius - b.radius) || d < 1e-4f) {
    return;
  }
  const float theta = std::atan2(dy, dx);
  const float phi = std::acos((a.radius - b.radius) / d);
  const float c1 = std::cos(theta + phi), s1 = std::sin(theta + phi);
  const float c2 = std::cos(theta - phi), s2 = std::sin(theta - phi);
  tgfx::Point quad[4] = {
      {a.center.x + a.radius * c1, a.center.y + a.radius * s1},
      {b.center.x + b.radius * c1, b.center.y + b.radius * s1},
      {b.center.x + b.radius * c2, b.center.y + b.radius * s2},
      {a.center.x + a.radius * c2, a.center.y + a.radius * s2},
  };
  if (signedArea(quad) < 0) {
    std::swap(quad[1], quad[3]);
  }
  path.moveTo(quad[0]);
  path.lineTo(quad[1]);
  path.lineTo(quad[2]);
  path.lineTo(quad[3]);
  path.close();
}

} // namespace

tgfx::Color toColor(uint32_t rgba, float alphaFactor) {
  return tgfx::Color(static_cast<float>((rgba >> 24) & 0xFF) / 255.0f, static_cast<float>((rgba >> 16) & 0xFF) / 255.0f,
                     static_cast<float>((rgba >> 8) & 0xFF) / 255.0f,
                     static_cast<float>(rgba & 0xFF) / 255.0f * alphaFactor);
}

tgfx::Path outlinePath(std::span<const Disc> discs) {
  tgfx::Path path;
  for (size_t i = 0; i < discs.size(); ++i) {
    const Disc& disc = discs[i];
    if (disc.radius > 0) {
      path.addOval(tgfx::Rect::MakeXYWH(disc.center.x - disc.radius, disc.center.y - disc.radius, 2 * disc.radius,
                                        2 * disc.radius));
    }
    if (i > 0) {
      addHull(path, discs[i - 1], disc);
    }
  }
  path.setFillType(tgfx::PathFillType::Winding);
  return path;
}

float inkAlpha(const Ink& ink) {
  switch (ink.type) {
    case InkType::Pen:
      return 1;
    case InkType::Marker:
      return 0.5f;
    case InkType::Pencil:
      return 0.85f;
  }
  return 1;
}

tgfx::Paint inkPaint(const Ink& ink, PaintTarget target, bool opaqueCoverage) {
  tgfx::Paint paint;
  paint.setAntiAlias(true);
  paint.setStyle(tgfx::PaintStyle::Fill);
  tgfx::Color color = toColor(ink.color, inkAlpha(ink));
  if (opaqueCoverage) {
    color.alpha = 1;
  }
  paint.setColor(color);
  if (ink.type == InkType::Pencil && target == PaintTarget::Raster) {
    paint.setMaskFilter(tgfx::MaskFilter::MakeShader(tgfx::Shader::MakeFractalNoise(0.9f, 0.9f, 2, 7.0f)));
  }
  return paint;
}

void drawStroke(tgfx::Canvas* canvas, const Stroke& stroke, PaintTarget target) {
  const auto& points = stroke.points();
  const auto discs = centerline(points, 0, points.size() - 1);
  canvas->drawPath(outlinePath(discs), inkPaint(stroke.ink(), target, false));
}

} // namespace sketch
