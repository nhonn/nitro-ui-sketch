#include "sketch/input/StrokeBuilder.hpp"

#include "sketch/geometry/Polyline.hpp"

#include <algorithm>
#include <numbers>

namespace sketch {

StrokeBuilder::Computed StrokeBuilder::compute(const TouchSample& sample, Point position, float zoom) const {
  float pressure;
  if (!_first.has_value()) {
    pressure = sample.force >= 0 ? std::clamp(sample.force, 0.0f, 1.0f) : 0.7f;
  } else {
    float target;
    if (sample.force >= 0) {
      target = std::clamp(sample.force, 0.0f, 1.0f);
    } else {
      const double dt = sample.time - _last.time;
      const float speed = dt > 0 ? distance(position, _lastPosition) / static_cast<float>(dt) * zoom : 0;
      target = 1 - std::clamp(speed / 1800.0f, 0.0f, 0.6f);
    }
    pressure = _pressure + 0.3f * (target - _pressure);
  }
  constexpr float halfPi = std::numbers::pi_v<float> / 2;
  const float tilt = sample.stylus ? std::clamp(1 - sample.altitude / halfPi, 0.0f, 1.0f) : 0;
  float size;
  switch (_ink.type) {
    case InkType::Pen:
      size = _ink.width * (0.35f + 0.9f * pressure);
      break;
    case InkType::Marker:
      size = _ink.width;
      break;
    case InkType::Pencil:
      size = _ink.width * (0.6f + 0.5f * pressure) * (1 + 1.5f * tilt);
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
  return {point, pressure};
}

bool StrokeBuilder::add(const TouchSample& sample, Point position, float zoom) {
  if (_first.has_value() && distance(position, _lastPosition) < 0.5f / zoom) {
    return false;
  }
  const Computed computed = compute(sample, position, zoom);
  if (!_first.has_value()) {
    _first = sample;
  }
  _points.push_back(computed.point);
  _pressure = computed.pressure;
  _last = sample;
  _lastPosition = position;
  _zoom = zoom;
  return true;
}

StrokePoint StrokeBuilder::preview(const TouchSample& sample, Point position) const {
  return compute(sample, position, _zoom).point;
}

} // namespace sketch
