#pragma once

#include "sketch/model/Types.hpp"

#include <span>
#include <vector>

namespace sketch {

float distance(Point a, Point b);
float distanceToSegment(Point p, Point a, Point b);
/** Shortest distance between segments a0-a1 and b0-b1; zero when they cross. */
float segmentDistance(Point a0, Point a1, Point b0, Point b1);
/** Even-odd rule. */
bool pointInPolygon(Point p, std::span<const Point> polygon);
/** Absolute area of a closed polygon. */
float polygonArea(std::span<const Point> polygon);
/** Inserts linearly interpolated samples so neighbours are at most `maxSpacing` apart. Keeps every input point. */
std::vector<StrokePoint> resample(std::span<const StrokePoint> points, float maxSpacing);

} // namespace sketch
