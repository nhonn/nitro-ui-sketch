#pragma once

#include "sketch/input/TouchSample.hpp"
#include "sketch/model/Types.hpp"

#include <optional>
#include <vector>

namespace sketch {

/** Turns touch samples into stroke points: decimation, pressure, tilt and nib direction dynamics per ink. */
class StrokeBuilder final {
 public:
  explicit StrokeBuilder(Ink ink) : _ink(ink) {}

  /** Returns false when the sample is too close to the previous one and was dropped. */
  bool add(const TouchSample& sample, Point contentPosition);
  const std::vector<StrokePoint>& points() const { return _points; }
  const Ink& ink() const { return _ink; }
  /** The point `sample` would produce, without adding it. For predicted samples. */
  StrokePoint preview(const TouchSample& sample, Point contentPosition) const;

 private:
  struct Computed {
    StrokePoint point;
    float pressure;
    /** Fountain pen nib factor: 0 along the nib edge, 1 across it. */
    float nib;
  };
  Computed compute(const TouchSample& sample, Point contentPosition) const;

  Ink _ink;
  std::vector<StrokePoint> _points;
  std::optional<TouchSample> _first;
  TouchSample _last;
  Point _lastPosition;
  float _pressure = 0;
  float _nib = 0.5f;
};

} // namespace sketch
