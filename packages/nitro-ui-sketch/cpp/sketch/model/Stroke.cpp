#include "sketch/model/Stroke.hpp"

#include <atomic>
#include <cmath>
#include <stdexcept>

namespace sketch {

namespace {

std::atomic<uint32_t> nextId{1};

bool isFinite(const StrokePoint& p) {
  return std::isfinite(p.x) && std::isfinite(p.y) && std::isfinite(p.timeOffset) && std::isfinite(p.size) &&
         std::isfinite(p.force) && std::isfinite(p.azimuth) && std::isfinite(p.altitude);
}

Rect pointBounds(const StrokePoint& p) {
  const float radius = std::max(p.size, 0.0f) / 2;
  return {p.x - radius, p.y - radius, 2 * radius, 2 * radius};
}

} // namespace

Stroke::Stroke(Token, Ink ink, std::vector<StrokePoint> points)
    : _id(nextId.fetch_add(1, std::memory_order_relaxed)), _ink(ink), _points(std::move(points)) {
  _bounds = pointBounds(_points.front());
  for (const auto& point : _points) {
    _bounds = _bounds.unite(pointBounds(point));
  }
}

StrokeRef Stroke::make(Ink ink, std::vector<StrokePoint> points) {
  if (points.empty()) {
    throw std::invalid_argument("nitro-ui-sketch: a stroke needs at least one point");
  }
  for (const auto& point : points) {
    if (!isFinite(point)) {
      throw std::invalid_argument("nitro-ui-sketch: stroke points must be finite");
    }
  }
  return std::make_shared<const Stroke>(Token{}, ink, std::move(points));
}

StrokeRef Stroke::withInk(Ink ink) const {
  return std::make_shared<const Stroke>(Token{}, ink, _points);
}

StrokeRef Stroke::translated(float dx, float dy) const {
  std::vector<StrokePoint> moved = _points;
  for (auto& point : moved) {
    point.x += dx;
    point.y += dy;
  }
  return std::make_shared<const Stroke>(Token{}, _ink, std::move(moved));
}

Rect boundsOf(const StrokeList& strokes) {
  if (strokes.empty()) {
    return {};
  }
  Rect bounds = strokes.front()->bounds();
  for (const auto& stroke : strokes) {
    bounds = bounds.unite(stroke->bounds());
  }
  return bounds;
}

} // namespace sketch
