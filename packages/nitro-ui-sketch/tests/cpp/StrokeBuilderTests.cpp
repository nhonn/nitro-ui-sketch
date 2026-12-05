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
    builder.add(TouchSample{x, 0, time, -1, std::numbers::pi_v<float> / 2, 0, false}, {x, 0});
  }
  return builder.points().back().size;
}

/** Finger samples moving 4 points per sample along (dx, dy); returns the last point's size. */
float finalSizeAlong(Ink ink, float dx, float dy) {
  StrokeBuilder builder(ink);
  for (int i = 0; i < 30; ++i) {
    const float x = static_cast<float>(i) * dx * 4;
    const float y = static_cast<float>(i) * dy * 4;
    builder.add(TouchSample{x, y, i * 0.008, -1, std::numbers::pi_v<float> / 2, 0, false}, {x, y});
  }
  return builder.points().back().size;
}

float tiltedSize(InkType type, float altitude) {
  StrokeBuilder builder(Ink{type, 0x000000FF, 4});
  builder.add(TouchSample{0, 0, 0, 0.5f, altitude, 0, true}, {0, 0});
  return builder.points().back().size;
}

} // namespace

void strokeBuilderTests() {
  const Ink pen{InkType::Pen, 0x000000FF, 6};
  CHECK(finalSize(pen, 3000) < finalSize(pen, 100));

  const Ink marker{InkType::Marker, 0x000000FF, 6};
  CHECK(finalSize(marker, 3000) == 6);
  CHECK(finalSize(marker, 100) == 6);

  const Ink monoline{InkType::Monoline, 0x000000FF, 3};
  CHECK(finalSize(monoline, 3000) == 3);
  CHECK(finalSize(monoline, 100) == 3);

  // The nib edge runs up and to the right: strokes down and to the right are broad, up and to the right hairlines.
  const Ink fountainPen{InkType::FountainPen, 0x000000FF, 6};
  const float across = finalSizeAlong(fountainPen, 1, 1);
  const float along = finalSizeAlong(fountainPen, 1, -1);
  CHECK(across > 3 * along);
  CHECK(across > 6);
  CHECK(along < 3);

  constexpr float steep = std::numbers::pi_v<float> / 2;
  constexpr float tilted = std::numbers::pi_v<float> / 6;
  CHECK(tiltedSize(InkType::Pencil, tilted) > tiltedSize(InkType::Pencil, steep));
  CHECK(tiltedSize(InkType::Crayon, tilted) > tiltedSize(InkType::Crayon, steep));
  CHECK(tiltedSize(InkType::Watercolor, tilted) == tiltedSize(InkType::Watercolor, steep));

  StrokeBuilder builder(pen);
  CHECK(builder.add(TouchSample{0, 0, 0, -1, 1.5f, 0, false}, {0, 0}));
  CHECK(!builder.add(TouchSample{0.1f, 0, 0.01, -1, 1.5f, 0, false}, {0.1f, 0}));
  CHECK(builder.add(TouchSample{2, 0, 0.02, -1, 1.5f, 0, false}, {2, 0}));
  CHECK(builder.points().size() == 2);
  CHECK(builder.points().back().force == 1);
  CHECK(builder.points().back().timeOffset > 0.019f);
  const auto predicted = builder.preview(TouchSample{4, 0, 0.03, -1, 1.5f, 0, false}, {4, 0});
  CHECK(predicted.x == 4);
  CHECK(builder.points().size() == 2);
}
