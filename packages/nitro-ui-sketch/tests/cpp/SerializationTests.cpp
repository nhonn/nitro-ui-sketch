#include "check.hpp"

#include "sketch/model/Serialization.hpp"

#include <cstring>

using namespace sketch;

namespace {

StrokeRef sample(InkType type, float offset) {
  std::vector<StrokePoint> points;
  for (int i = 0; i < 5; ++i) {
    const float f = static_cast<float>(i);
    points.push_back({offset + f * 3.25f, offset - f * 1.5f, f * 0.016f, 2 + f * 0.1f, 0.2f * f, 0.3f, 1.1f});
  }
  return Stroke::make(Ink{type, 0x11223344u + static_cast<uint32_t>(type), 3.5f + offset}, std::move(points));
}

bool sameBits(float a, float b) {
  return std::memcmp(&a, &b, sizeof(float)) == 0;
}

} // namespace

void serializationTests() {
  StrokeList strokes;
  for (uint8_t type = 0; type <= static_cast<uint8_t>(kLastInkType); ++type) {
    strokes.push_back(sample(static_cast<InkType>(type), 10.0f * type));
  }
  const size_t count = strokes.size();
  CHECK(count == 7);
  const auto bytes = serialize(strokes);
  CHECK(bytes.size() == 12 + count * (16 + 5 * 28));
  const StrokeList restored = deserialize(bytes.data(), bytes.size());
  CHECK(restored.size() == count);
  bool exact = restored.size() == count;
  for (size_t s = 0; exact && s < strokes.size(); ++s) {
    const Stroke& a = *strokes[s];
    const Stroke& b = *restored[s];
    exact = a.ink().type == b.ink().type && a.ink().color == b.ink().color && sameBits(a.ink().width, b.ink().width) &&
            a.points().size() == b.points().size();
    for (size_t i = 0; exact && i < a.points().size(); ++i) {
      exact = std::memcmp(&a.points()[i], &b.points()[i], sizeof(StrokePoint)) == 0;
    }
  }
  CHECK(exact);

  auto badMagic = bytes;
  badMagic[0] = 'X';
  CHECK_THROWS(deserialize(badMagic.data(), badMagic.size()), "not a nitro-ui-sketch drawing");
  CHECK_THROWS(deserialize(bytes.data(), 8), "not a nitro-ui-sketch drawing");

  auto version2 = bytes;
  version2[4] = 2;
  CHECK_THROWS(deserialize(version2.data(), version2.size()), "unsupported drawing version 2");

  // Cut in the middle of the second stroke's third point.
  const size_t cut = 12 + (16 + 5 * 28) + 16 + 2 * 28 + 10;
  CHECK_THROWS(deserialize(bytes.data(), cut), "drawing data is truncated");

  auto withTrailing = bytes;
  withTrailing.push_back(0xAB);
  CHECK(deserialize(withTrailing.data(), withTrailing.size()).size() == count);

  // The first stroke's type byte follows the 12-byte header.
  auto unknownInk = bytes;
  unknownInk[12] = static_cast<uint8_t>(kLastInkType) + 1;
  CHECK_THROWS(deserialize(unknownInk.data(), unknownInk.size()), "drawing data is truncated");

  CHECK(serialize({}).size() == 12);
}
