#pragma once

#include "sketch/model/Types.hpp"

#include <span>
#include <vector>

namespace sketch {

struct Disc {
  Point center;
  float radius = 0;
};

/**
 * Samples the uniform Catmull-Rom curve through `points` (end points duplicated) from point `first`
 * to point `last` inclusive. The first disc sits on `points[first]`; each span adds its samples.
 * Live and committed strokes share this, so they render identically.
 */
std::vector<Disc> centerline(std::span<const StrokePoint> points, size_t first, size_t last);

} // namespace sketch
