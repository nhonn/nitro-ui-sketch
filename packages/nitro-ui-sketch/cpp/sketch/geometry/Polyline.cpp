#include "sketch/geometry/Polyline.hpp"

#include <algorithm>
#include <cmath>

namespace sketch {

namespace {

float cross(Point o, Point a, Point b) {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

bool segmentsCross(Point a0, Point a1, Point b0, Point b1) {
  const float d1 = cross(b0, b1, a0);
  const float d2 = cross(b0, b1, a1);
  const float d3 = cross(a0, a1, b0);
  const float d4 = cross(a0, a1, b1);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

StrokePoint lerp(const StrokePoint& a, const StrokePoint& b, float t) {
  auto mix = [t](float from, float to) { return from + (to - from) * t; };
  return {mix(a.x, b.x),       mix(a.y, b.y),     mix(a.timeOffset, b.timeOffset), mix(a.size, b.size),
          mix(a.force, b.force), mix(a.azimuth, b.azimuth), mix(a.altitude, b.altitude)};
}

} // namespace

float distance(Point a, Point b) {
  return std::hypot(a.x - b.x, a.y - b.y);
}

float distanceToSegment(Point p, Point a, Point b) {
  const float dx = b.x - a.x;
  const float dy = b.y - a.y;
  const float lengthSquared = dx * dx + dy * dy;
  if (lengthSquared <= 0) {
    return distance(p, a);
  }
  const float t = std::clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared, 0.0f, 1.0f);
  return distance(p, {a.x + t * dx, a.y + t * dy});
}

float segmentDistance(Point a0, Point a1, Point b0, Point b1) {
  if (segmentsCross(a0, a1, b0, b1)) {
    return 0;
  }
  return std::min({distanceToSegment(a0, b0, b1), distanceToSegment(a1, b0, b1), distanceToSegment(b0, a0, a1),
                   distanceToSegment(b1, a0, a1)});
}

bool pointInPolygon(Point p, std::span<const Point> polygon) {
  bool inside = false;
  const size_t count = polygon.size();
  for (size_t i = 0, j = count - 1; i < count; j = i++) {
    const Point& a = polygon[i];
    const Point& b = polygon[j];
    if ((a.y > p.y) != (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

float polygonArea(std::span<const Point> polygon) {
  float twice = 0;
  const size_t count = polygon.size();
  for (size_t i = 0, j = count - 1; i < count; j = i++) {
    twice += polygon[j].x * polygon[i].y - polygon[i].x * polygon[j].y;
  }
  return std::abs(twice) / 2;
}

std::vector<StrokePoint> resample(std::span<const StrokePoint> points, float maxSpacing) {
  std::vector<StrokePoint> out;
  if (points.empty()) {
    return out;
  }
  out.reserve(points.size());
  out.push_back(points.front());
  for (size_t i = 1; i < points.size(); ++i) {
    const StrokePoint& a = points[i - 1];
    const StrokePoint& b = points[i];
    const float length = distance({a.x, a.y}, {b.x, b.y});
    const int steps = std::max(1, static_cast<int>(std::ceil(length / maxSpacing)));
    for (int step = 1; step < steps; ++step) {
      out.push_back(lerp(a, b, static_cast<float>(step) / static_cast<float>(steps)));
    }
    out.push_back(b);
  }
  return out;
}

} // namespace sketch
