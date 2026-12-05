#include "sketch/geometry/Ruler.hpp"

#include <numbers>

namespace sketch {

namespace {

constexpr float kDegree = std::numbers::pi_v<float> / 180;
constexpr float kRestStep = 45 * kDegree;
constexpr float kRestTolerance = 3 * kDegree;

} // namespace

float Ruler::offsetOf(Point point) const {
  const Point n = normal();
  return (point.x - center.x) * n.x + (point.y - center.y) * n.y;
}

bool Ruler::contains(Point point) const {
  return std::abs(offsetOf(point)) <= kThickness / 2;
}

std::optional<float> Ruler::snapOffset(Point point, float inkRadius) const {
  const float offset = offsetOf(point);
  if (std::abs(offset) > kThickness / 2 + kSnapDistance) {
    return std::nullopt;
  }
  const float edge = kThickness / 2 + std::max(inkRadius, 0.0f);
  return offset < 0 ? -edge : edge;
}

Point Ruler::project(Point point, float offset) const {
  const Point n = normal();
  const float shift = offset - offsetOf(point);
  return {point.x + n.x * shift, point.y + n.y * shift};
}

Ruler Ruler::transformed(float dx, float dy, float radians, Point focus) const {
  const float c = std::cos(radians);
  const float s = std::sin(radians);
  const float rx = center.x - focus.x;
  const float ry = center.y - focus.y;
  return {{focus.x + rx * c - ry * s + dx, focus.y + rx * s + ry * c + dy}, angle + radians};
}

float snapRulerAngle(float radians) {
  const float rest = std::round(radians / kRestStep) * kRestStep;
  return std::abs(radians - rest) <= kRestTolerance ? rest : radians;
}

int rulerDegrees(float radians) {
  const int degrees = static_cast<int>(std::lround(radians / kDegree));
  const int half = ((degrees % 180) + 180) % 180;
  return half > 90 ? 180 - half : half;
}

} // namespace sketch
