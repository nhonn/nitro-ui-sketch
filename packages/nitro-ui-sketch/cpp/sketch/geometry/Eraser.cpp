#include "sketch/geometry/Eraser.hpp"

#include "sketch/geometry/Polyline.hpp"

#include <algorithm>

namespace sketch {

namespace {

bool touches(const Stroke& stroke, Point a, Point b, float radius) {
  const auto& points = stroke.points();
  if (points.size() == 1) {
    const StrokePoint& p = points.front();
    return distanceToSegment({p.x, p.y}, a, b) <= radius + p.size / 2;
  }
  for (size_t i = 1; i < points.size(); ++i) {
    const StrokePoint& p = points[i - 1];
    const StrokePoint& q = points[i];
    if (segmentDistance({p.x, p.y}, {q.x, q.y}, a, b) <= radius + std::max(p.size, q.size) / 2) {
      return true;
    }
  }
  return false;
}

} // namespace

StrokeList hitStrokes(const StrokeList& strokes, Point a, Point b, float radius) {
  const Rect sweep = Rect::fromPoints(a, b);
  StrokeList hits;
  for (const auto& stroke : strokes) {
    if (stroke->bounds().inflate(radius).intersects(sweep) && touches(*stroke, a, b, radius)) {
      hits.push_back(stroke);
    }
  }
  return hits;
}

SplitResult splitStroke(const StrokeRef& stroke, Point a, Point b, float radius) {
  const auto dense = resample(stroke->points(), std::max(0.5f, radius / 2));
  std::vector<bool> erased(dense.size());
  bool any = false;
  for (size_t i = 0; i < dense.size(); ++i) {
    erased[i] = distanceToSegment({dense[i].x, dense[i].y}, a, b) <= radius;
    any = any || erased[i];
  }
  SplitResult result;
  if (!any) {
    return result;
  }
  result.changed = true;
  std::vector<StrokePoint> run;
  const auto flush = [&] {
    if (run.size() >= 2) {
      result.pieces.push_back(Stroke::make(stroke->ink(), std::move(run)));
    }
    run.clear();
  };
  for (size_t i = 0; i < dense.size(); ++i) {
    if (erased[i]) {
      flush();
    } else {
      run.push_back(dense[i]);
    }
  }
  flush();
  return result;
}

} // namespace sketch
