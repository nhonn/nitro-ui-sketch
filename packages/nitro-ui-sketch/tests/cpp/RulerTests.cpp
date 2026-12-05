#include "check.hpp"

#include "sketch/geometry/Ruler.hpp"

#include <cmath>
#include <numbers>

using namespace sketch;

namespace {

constexpr float kPi = std::numbers::pi_v<float>;

bool near(float a, float b) {
  return std::abs(a - b) < 1e-3f;
}

} // namespace

void rulerTests() {
  // Horizontal ruler through (100, 100): the band spans y 62..138, its normal points down.
  const Ruler flat{{100, 100}, 0};
  CHECK(flat.contains({500, 130}));
  CHECK(!flat.contains({0, 140}));

  // Strokes follow the nearer edge, pushed out by the ink radius; far ones do not snap.
  CHECK(flat.snapOffset({0, 150}, 2) == 40.0f);
  CHECK(flat.snapOffset({0, 90}, 2) == -40.0f);
  CHECK(!flat.snapOffset({0, 100 + 38 + 25}, 2).has_value());
  const Point snapped = flat.project({30, 151}, 40);
  CHECK(near(snapped.x, 30) && near(snapped.y, 140));

  // Diagonal ruler: projection keeps the position along the ruler and lands at the offset.
  const Ruler diagonal{{0, 0}, -kPi / 4};
  const Point onEdge = diagonal.project({10, 30}, 40);
  CHECK(near(diagonal.offsetOf(onEdge), 40));
  const Point along = diagonal.direction();
  CHECK(near(onEdge.x * along.x + onEdge.y * along.y, 10 * along.x + 30 * along.y));

  // Turning about a focus moves the centre around it.
  const Ruler turned = flat.transformed(5, 0, kPi / 2, {100, 0});
  CHECK(near(turned.center.x, 5) && near(turned.center.y, 0));
  CHECK(near(turned.angle, kPi / 2));

  // Rests on multiples of 45° within 3°.
  CHECK(near(snapRulerAngle(kPi / 4 + 0.04f), kPi / 4));
  CHECK(snapRulerAngle(0.3f) == 0.3f);
  CHECK(snapRulerAngle(-0.02f) == 0);

  // The label shows the acute angle.
  CHECK(rulerDegrees(-kPi / 4) == 45);
  CHECK(rulerDegrees(3 * kPi / 4) == 45);
  CHECK(rulerDegrees(kPi) == 0);
  CHECK(rulerDegrees(kPi / 2) == 90);
  CHECK(rulerDegrees(-2 * kPi / 3) == 60);
}
