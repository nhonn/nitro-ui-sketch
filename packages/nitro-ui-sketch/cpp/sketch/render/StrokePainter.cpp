#include "sketch/render/StrokePainter.hpp"

#include "tgfx/core/Canvas.h"
#include "tgfx/core/ColorFilter.h"
#include "tgfx/core/MaskFilter.h"
#include "tgfx/core/Shader.h"

#include <algorithm>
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

/** Keeps colour and maps alpha to `scale * alpha + offset`, clamped. */
std::shared_ptr<tgfx::ColorFilter> alphaRamp(float scale, float offset) {
  return tgfx::ColorFilter::Matrix({1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, scale, offset});
}

/** Coverage texture in content space: paper grain for pencil and crayon, pigment blooms for watercolour. */
std::shared_ptr<tgfx::MaskFilter> inkTexture(InkType type) {
  switch (type) {
    case InkType::Pencil:
      return tgfx::MaskFilter::MakeShader(tgfx::Shader::MakeFractalNoise(0.9f, 0.9f, 2, 7.0f));
    case InkType::Crayon: {
      // Wax skips the paper's low points: a steep ramp leaves speckled gaps in otherwise solid colour.
      auto grain = tgfx::Shader::MakeFractalNoise(0.6f, 0.6f, 3, 11.0f)->makeWithColorFilter(alphaRamp(4, -1.2f));
      return tgfx::MaskFilter::MakeShader(std::move(grain));
    }
    case InkType::Watercolor: {
      // Inverted, so the wash stays near full coverage with broad lighter blooms where pigment thins out.
      auto blooms =
          tgfx::Shader::MakeFractalNoise(0.04f, 0.04f, 3, 3.0f)->makeWithColorFilter(alphaRamp(0.9f, -0.3f));
      return tgfx::MaskFilter::MakeShader(std::move(blooms), true);
    }
    case InkType::Pen:
    case InkType::Marker:
    case InkType::Monoline:
    case InkType::FountainPen:
      return nullptr;
  }
  return nullptr;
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
    case InkType::Monoline:
    case InkType::FountainPen:
      return 1;
    case InkType::Marker:
      return 0.5f;
    case InkType::Pencil:
      return 0.85f;
    case InkType::Watercolor:
      return 0.4f;
    case InkType::Crayon:
      return 0.9f;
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
  if (target == PaintTarget::Raster) {
    paint.setMaskFilter(inkTexture(ink.type));
  }
  return paint;
}

std::shared_ptr<tgfx::ImageFilter> inkFilter(const Ink& ink, float deviceScale) {
  if (ink.type != InkType::Watercolor) {
    return nullptr;
  }
  const float sigma = std::max(0.5f, 0.08f * ink.width) * deviceScale;
  return tgfx::ImageFilter::Blur(sigma, sigma);
}

void drawStroke(tgfx::Canvas* canvas, const Stroke& stroke, PaintTarget target) {
  const auto& points = stroke.points();
  const auto discs = centerline(points, 0, points.size() - 1);
  tgfx::Paint paint = inkPaint(stroke.ink(), target, false);
  if (target == PaintTarget::Raster) {
    paint.setImageFilter(inkFilter(stroke.ink(), canvas->getMatrix().getMaxScale()));
  }
  canvas->drawPath(outlinePath(discs), paint);
}

} // namespace sketch
