#include "check.hpp"

#include "sketch/input/StrokeBuilder.hpp"

#include <numbers>

using namespace sketch;

namespace {

/** Finger samples along +x at `speed` points per second; returns the last point's size. */
float finalSize(Ink ink, float speed) {
  StrokeBuilder builder(ink);
  for (int i = 0; i < 30; ++i) {
    const double time = i * 0.008;
    const float x = static_cast<float>(time) * speed;
    builder.add(TouchSample{x, 0, time, -1, std::numbers::pi_v<float> / 2, 0, false}, {x, 0}, 1);
  }
  return builder.points().back().size;
}

float pencilSize(float altitude) {
  StrokeBuilder builder(Ink{InkType::Pencil, 0x000000FF, 4});
  builder.add(TouchSample{0, 0, 0, 0.5f, altitude, 0, true}, {0, 0}, 1);
  return builder.points().back().size;
}

} // namespace

void strokeBuilderTests() {
  const Ink pen{InkType::Pen, 0x000000FF, 6};
  CHECK(finalSize(pen, 3000) < finalSize(pen, 100));

  const Ink marker{InkType::Marker, 0x000000FF, 6};
  CHECK(finalSize(marker, 3000) == 6);
  CHECK(finalSize(marker, 100) == 6);

  CHECK(pencilSize(std::numbers::pi_v<float> / 6) > pencilSize(std::numbers::pi_v<float> / 2));

  StrokeBuilder builder(pen);
  CHECK(builder.add(TouchSample{0, 0, 0, -1, 1.5f, 0, false}, {0, 0}, 1));
  CHECK(!builder.add(TouchSample{0.1f, 0, 0.01, -1, 1.5f, 0, false}, {0.1f, 0}, 1));
  CHECK(builder.add(TouchSample{2, 0, 0.02, -1, 1.5f, 0, false}, {2, 0}, 1));
  CHECK(builder.points().size() == 2);
  CHECK(builder.points().back().force == 1);
  CHECK(builder.points().back().timeOffset > 0.019f);
  const auto predicted = builder.preview(TouchSample{4, 0, 0.03, -1, 1.5f, 0, false}, {4, 0});
  CHECK(predicted.x == 4);
  CHECK(builder.points().size() == 2);
}
