#pragma once

#include "sketch/model/Types.hpp"

#include <optional>

namespace sketch {

/**
 * A straightedge in view points: a band `kThickness` wide, endless along `angle`, through `center`.
 * Strokes that start on it or near one of its edges follow that edge.
 */
struct Ruler {
  /** Width of the band. */
  static constexpr float kThickness = 76;
  /** How far outside an edge a stroke may start and still follow it. */
  static constexpr float kSnapDistance = 24;

  Point center;
  /** Radians clockwise from the view's x axis (y points down). */
  float angle = 0;

  /** Unit vector along the ruler. */
  Point direction() const { return {std::cos(angle), std::sin(angle)}; }
  /** Unit vector across the ruler, `direction` turned a quarter clockwise. */
  Point normal() const { return {-std::sin(angle), std::cos(angle)}; }
  /** Signed distance of `point` from the centre line, along `normal`. */
  float offsetOf(Point point) const;
  /** Whether `point` lies on the band. */
  bool contains(Point point) const;
  /**
   * The offset of the line a stroke starting at `point` follows: the nearer edge pushed out by `inkRadius`
   * so the ink lies against it. `nullopt` when `point` is farther than `kSnapDistance` outside the band.
   */
  std::optional<float> snapOffset(Point point, float inkRadius) const;
  /** `point` moved across the ruler onto the line at `offset`. */
  Point project(Point point, float offset) const;
  /** Turned by `radians` about `focus`, then moved by `dx`, `dy`. */
  Ruler transformed(float dx, float dy, float radians, Point focus) const;
};

/** `radians` pulled to the nearest multiple of 45° when within 3° of it, so the ruler rests on round angles. */
float snapRulerAngle(float radians);

/** The acute angle of a ruler with the x axis, in whole degrees from 0 to 90, as its label shows it. */
int rulerDegrees(float radians);

} // namespace sketch
