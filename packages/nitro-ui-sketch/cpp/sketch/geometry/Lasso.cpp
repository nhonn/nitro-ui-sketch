#include "sketch/geometry/Lasso.hpp"

#include "sketch/geometry/Polyline.hpp"

namespace sketch {

StrokeList strokesInside(const StrokeList& strokes, std::span<const Point> polygon) {
  StrokeList selected;
  if (polygon.size() < 3) {
    return selected;
  }
  Rect area = Rect::fromPoints(polygon.front(), polygon.front());
  for (const Point& point : polygon) {
    area = area.unite(Rect::fromPoints(point, point));
  }
  for (const auto& stroke : strokes) {
    if (!stroke->bounds().intersects(area)) {
      continue;
    }
    size_t inside = 0;
    for (const auto& p : stroke->points()) {
      if (pointInPolygon({p.x, p.y}, polygon)) {
        ++inside;
      }
    }
    if (inside * 2 > stroke->points().size()) {
      selected.push_back(stroke);
    }
  }
  return selected;
}

} // namespace sketch
