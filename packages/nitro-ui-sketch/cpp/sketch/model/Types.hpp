#pragma once

#include <algorithm>
#include <cmath>
#include <cstdint>

namespace sketch {

struct Point {
  float x = 0;
  float y = 0;
};

struct Size {
  float width = 0;
  float height = 0;
};

struct Rect {
  float x = 0;
  float y = 0;
  float width = 0;
  float height = 0;

  float right() const { return x + width; }
  float bottom() const { return y + height; }
  bool isEmpty() const { return !(width > 0) || !(height > 0); }

  /** Smallest rect holding both. */
  Rect unite(const Rect& other) const {
    const float left = std::min(x, other.x);
    const float top = std::min(y, other.y);
    return {left, top, std::max(right(), other.right()) - left, std::max(bottom(), other.bottom()) - top};
  }
  Rect inflate(float amount) const { return {x - amount, y - amount, width + 2 * amount, height + 2 * amount}; }
  Rect offset(float dx, float dy) const { return {x + dx, y + dy, width, height}; }
  bool intersects(const Rect& other) const {
    return x <= other.right() && other.x <= right() && y <= other.bottom() && other.y <= bottom();
  }
  bool contains(Point point) const { return point.x >= x && point.x <= right() && point.y >= y && point.y <= bottom(); }

  static Rect fromPoints(Point a, Point b) {
    return {std::min(a.x, b.x), std::min(a.y, b.y), std::abs(a.x - b.x), std::abs(a.y - b.y)};
  }
};

enum class InkType : uint8_t {
  Pen = 0,
  Marker = 1,
  Pencil = 2,
  Monoline = 3,
  FountainPen = 4,
  Watercolor = 5,
  Crayon = 6,
};
/** Highest `InkType` value; serialized types above it are invalid. */
inline constexpr InkType kLastInkType = InkType::Crayon;

struct Ink {
  InkType type = InkType::Pen;
  /** 0xRRGGBBAA */
  uint32_t color = 0x000000FF;
  /** Content points. */
  float width = 4;
};

/** One stroke sample in content space. Exactly seven floats; the serialization format relies on it. */
struct StrokePoint {
  float x = 0;
  float y = 0;
  float timeOffset = 0;
  float size = 0;
  float force = 1;
  float azimuth = 0;
  float altitude = 0;
};
static_assert(sizeof(StrokePoint) == 28);

} // namespace sketch
