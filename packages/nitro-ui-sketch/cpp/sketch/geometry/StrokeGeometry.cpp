#include "sketch/geometry/StrokeGeometry.hpp"

#include "sketch/geometry/Polyline.hpp"

#include <algorithm>
#include <cmath>

namespace sketch {

namespace {

float catmullRom(float p0, float p1, float p2, float p3, float t) {
  const float t2 = t * t;
  const float t3 = t2 * t;
  return 0.5f * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

} // namespace

std::vector<Disc> centerline(std::span<const StrokePoint> points, size_t first, size_t last) {
  std::vector<Disc> discs;
  if (points.empty() || first >= points.size()) {
    return discs;
  }
  last = std::min(last, points.size() - 1);
  const auto at = [&](ptrdiff_t index) -> const StrokePoint& {
    return points[static_cast<size_t>(std::clamp<ptrdiff_t>(index, 0, static_cast<ptrdiff_t>(points.size()) - 1))];
  };
  discs.push_back({{points[first].x, points[first].y}, points[first].size / 2});
  for (size_t i = first; i < last; ++i) {
    const auto index = static_cast<ptrdiff_t>(i);
    const StrokePoint& p0 = at(index - 1);
    const StrokePoint& p1 = at(index);
    const StrokePoint& p2 = at(index + 1);
    const StrokePoint& p3 = at(index + 2);
    const float length = distance({p1.x, p1.y}, {p2.x, p2.y});
    const float size = std::min(p1.size, p2.size);
    const int samples = std::clamp(static_cast<int>(std::ceil(length / std::max(1.0f, 0.3f * size))), 1, 24);
    for (int k = 1; k <= samples; ++k) {
      const float t = static_cast<float>(k) / static_cast<float>(samples);
      discs.push_back({{catmullRom(p0.x, p1.x, p2.x, p3.x, t), catmullRom(p0.y, p1.y, p2.y, p3.y, t)},
                       (p1.size + (p2.size - p1.size) * t) / 2});
    }
  }
  return discs;
}

} // namespace sketch
