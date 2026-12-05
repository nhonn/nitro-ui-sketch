#include "sketch/model/Serialization.hpp"

#include <bit>
#include <cstring>
#include <stdexcept>
#include <string>

namespace sketch {

namespace {

constexpr uint8_t kMagic[4] = {'N', 'U', 'S', 'K'};
constexpr uint16_t kVersion = 1;

class Writer {
 public:
  explicit Writer(std::vector<uint8_t>& out) : _out(out) {}
  void u8(uint8_t value) { _out.push_back(value); }
  void u16(uint16_t value) {
    for (int shift = 0; shift < 16; shift += 8) _out.push_back(static_cast<uint8_t>(value >> shift));
  }
  void u32(uint32_t value) {
    for (int shift = 0; shift < 32; shift += 8) _out.push_back(static_cast<uint8_t>(value >> shift));
  }
  void f32(float value) { u32(std::bit_cast<uint32_t>(value)); }

 private:
  std::vector<uint8_t>& _out;
};

class Reader {
 public:
  Reader(const uint8_t* data, size_t size) : _data(data), _size(size) {}
  uint8_t u8() {
    need(1);
    return _data[_offset++];
  }
  uint16_t u16() {
    need(2);
    uint16_t value = static_cast<uint16_t>(_data[_offset] | (_data[_offset + 1] << 8));
    _offset += 2;
    return value;
  }
  uint32_t u32() {
    need(4);
    uint32_t value = 0;
    for (int i = 0; i < 4; ++i) value |= static_cast<uint32_t>(_data[_offset + i]) << (8 * i);
    _offset += 4;
    return value;
  }
  float f32() { return std::bit_cast<float>(u32()); }
  void skip(size_t count) {
    need(count);
    _offset += count;
  }
  size_t remaining() const { return _size - _offset; }

 private:
  void need(size_t count) const {
    if (_size - _offset < count) {
      throw std::invalid_argument("nitro-ui-sketch: drawing data is truncated");
    }
  }
  const uint8_t* _data;
  size_t _size;
  size_t _offset = 0;
};

} // namespace

std::vector<uint8_t> serialize(const StrokeList& strokes) {
  size_t size = 12;
  for (const auto& stroke : strokes) size += 16 + stroke->points().size() * sizeof(StrokePoint);
  std::vector<uint8_t> out;
  out.reserve(size);
  Writer writer(out);
  for (uint8_t byte : kMagic) writer.u8(byte);
  writer.u16(kVersion);
  writer.u16(0);
  writer.u32(static_cast<uint32_t>(strokes.size()));
  for (const auto& stroke : strokes) {
    const Ink& ink = stroke->ink();
    writer.u8(static_cast<uint8_t>(ink.type));
    writer.u8(0);
    writer.u8(0);
    writer.u8(0);
    writer.u32(ink.color);
    writer.f32(ink.width);
    writer.u32(static_cast<uint32_t>(stroke->points().size()));
    for (const auto& p : stroke->points()) {
      writer.f32(p.x);
      writer.f32(p.y);
      writer.f32(p.timeOffset);
      writer.f32(p.size);
      writer.f32(p.force);
      writer.f32(p.azimuth);
      writer.f32(p.altitude);
    }
  }
  return out;
}

StrokeList deserialize(const uint8_t* data, size_t size) {
  if (data == nullptr || size < 12 || std::memcmp(data, kMagic, 4) != 0) {
    throw std::invalid_argument("nitro-ui-sketch: not a nitro-ui-sketch drawing");
  }
  Reader reader(data, size);
  reader.skip(4);
  const uint16_t version = reader.u16();
  if (version != kVersion) {
    throw std::invalid_argument("nitro-ui-sketch: unsupported drawing version " + std::to_string(version));
  }
  reader.u16();
  const uint32_t strokeCount = reader.u32();
  StrokeList strokes;
  // Each stroke takes at least 16 + 28 bytes; do not trust the count for the reservation.
  strokes.reserve(std::min<size_t>(strokeCount, reader.remaining() / 44));
  for (uint32_t s = 0; s < strokeCount; ++s) {
    const uint8_t type = reader.u8();
    reader.skip(3);
    if (type > static_cast<uint8_t>(kLastInkType)) {
      throw std::invalid_argument("nitro-ui-sketch: drawing data is truncated");
    }
    Ink ink{static_cast<InkType>(type), reader.u32(), 0};
    ink.width = reader.f32();
    const uint32_t pointCount = reader.u32();
    if (pointCount == 0 || reader.remaining() / sizeof(StrokePoint) < pointCount) {
      throw std::invalid_argument("nitro-ui-sketch: drawing data is truncated");
    }
    std::vector<StrokePoint> points(pointCount);
    for (auto& p : points) {
      p.x = reader.f32();
      p.y = reader.f32();
      p.timeOffset = reader.f32();
      p.size = reader.f32();
      p.force = reader.f32();
      p.azimuth = reader.f32();
      p.altitude = reader.f32();
    }
    strokes.push_back(Stroke::make(ink, std::move(points)));
  }
  return strokes;
}

} // namespace sketch
