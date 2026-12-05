#include "check.hpp"

#include "sketch/geometry/Eraser.hpp"

#include <algorithm>

using namespace sketch;

namespace {

StrokeRef horizontal() {
  return Stroke::make(Ink{}, {StrokePoint{0, 0, 0, 4, 1, 0, 1.5f}, StrokePoint{100, 0, 1, 4, 1, 0, 1.5f}});
}

} // namespace

void eraserTests() {
  const StrokeList strokes{horizontal()};
  CHECK(hitStrokes(strokes, {50, -10}, {50, 10}, 2).size() == 1);
  CHECK(hitStrokes(strokes, {50, 20}, {60, 20}, 2).empty());
  CHECK(hitStrokes(strokes, {50, 3.9f}, {50, 3.9f}, 2).size() == 1);

  const auto split = splitStroke(strokes.front(), {50, 0}, {50, 0}, 5);
  CHECK(split.changed);
  CHECK(split.pieces.size() == 2);
  if (split.pieces.size() == 2) {
    float leftMax = -1e9f;
    for (const auto& p : split.pieces[0]->points()) leftMax = std::max(leftMax, p.x);
    float rightMin = 1e9f;
    for (const auto& p : split.pieces[1]->points()) rightMin = std::min(rightMin, p.x);
    CHECK(leftMax <= 45.5f);
    CHECK(rightMin >= 54.5f);
  }
  CHECK(!splitStroke(strokes.front(), {50, 30}, {50, 30}, 5).changed);
  CHECK(splitStroke(strokes.front(), {-10, 0}, {110, 0}, 5).pieces.empty());
}
