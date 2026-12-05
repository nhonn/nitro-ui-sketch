#include "sketch/input/StrokeBuilder.hpp"

#include "sketch/geometry/Polyline.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace sketch {

namespace {

/** Fountain pen nib edge: 45° up and to the right in y-down content space, as held by a right hand. */
constexpr float kNibAngle = -std::numbers::pi_v<float> / 4;

} // namespace

StrokeBuilder::Computed StrokeBuilder::compute(const TouchSample& sample, Point position) const {
  float pressure;
  if (!_first.has_value()) {
    pressure = sample.force >= 0 ? std::clamp(sample.force, 0.0f, 1.0f) : 0.7f;
  } else {
    float target;
    if (sample.force >= 0) {
      target = std::clamp(sample.force, 0.0f, 1.0f);
    } else {
      const double dt = sample.time - _last.time;
      const float speed = dt > 0 ? distance(position, _lastPosition) / static_cast<float>(dt) : 0;
      target = 1 - std::clamp(speed / 1800.0f, 0.0f, 0.6f);
    }
    pressure = _pressure + 0.3f * (target - _pressure);
  }
  constexpr float halfPi = std::numbers::pi_v<float> / 2;
  const float tilt = sample.stylus ? std::clamp(1 - sample.altitude / halfPi, 0.0f, 1.0f) : 0;
  float nib = _nib;
  if (_ink.type == InkType::FountainPen && _first.has_value()) {
    // Broad where the stroke crosses the nib edge, a hairline along it; smoothed against jittery directions.
    const float direction = std::atan2(position.y - _lastPosition.y, position.x - _lastPosition.x);
    nib = _nib + 0.35f * (std::abs(std::sin(direction - kNibAngle)) - _nib);
  }
  float size;
  switch (_ink.type) {
    case InkType::Pen:
      size = _ink.width * (0.35f + 0.9f * pressure);
      break;
    case InkType::Marker:
    case InkType::Monoline:
      size = _ink.width;
      break;
    case InkType::Pencil:
      size = _ink.width * (0.6f + 0.5f * pressure) * (1 + 1.5f * tilt);
      break;
    case InkType::FountainPen:
      size = _ink.width * (0.25f + 0.95f * nib) * (0.7f + 0.45f * pressure);
      break;
    case InkType::Watercolor:
      size = _ink.width * (0.75f + 0.4f * pressure);
      break;
    case InkType::Crayon:
      size = _ink.width * (0.85f + 0.3f * pressure) * (1 + 0.8f * tilt);
      break;
  }
  const double start = _first.has_value() ? _first->time : sample.time;
  StrokePoint point{position.x,
                    position.y,
                    static_cast<float>(sample.time - start),
                    size,
                    sample.force < 0 ? 1.0f : std::clamp(sample.force, 0.0f, 1.0f),
                    sample.azimuth,
                    sample.altitude};
  return {point, pressure, nib};
}

bool StrokeBuilder::add(const TouchSample& sample, Point position) {
  if (_first.has_value() && distance(position, _lastPosition) < 0.5f) {
    return false;
  }
  const Computed computed = compute(sample, position);
  if (!_first.has_value()) {
    _first = sample;
  }
  _points.push_back(computed.point);
  _pressure = computed.pressure;
  _nib = computed.nib;
  _last = sample;
  _lastPosition = position;
  return true;
}

StrokePoint StrokeBuilder::preview(const TouchSample& sample, Point position) const {
  return compute(sample, position).point;
}

} // namespace sketch
