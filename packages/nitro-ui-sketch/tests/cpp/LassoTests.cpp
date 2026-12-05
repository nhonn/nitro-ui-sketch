#include "check.hpp"

#include "sketch/geometry/Lasso.hpp"
#include "sketch/geometry/Polyline.hpp"

using namespace sketch;

void lassoTests() {
  const std::vector<Point> square{{0, 0}, {10, 0}, {10, 10}, {0, 10}};
  CHECK(polygonArea(square) == 100);
  const auto inside = Stroke::make(Ink{}, {StrokePoint{2, 2, 0, 1, 1, 0, 0}, StrokePoint{8, 8, 0, 1, 1, 0, 0}});
  const auto half = Stroke::make(Ink{}, {StrokePoint{5, 5, 0, 1, 1, 0, 0}, StrokePoint{20, 5, 0, 1, 1, 0, 0}});
  const auto selected = strokesInside({inside, half}, square);
  CHECK(selected.size() == 1);
  CHECK(!selected.empty() && selected.front() == inside);
}
