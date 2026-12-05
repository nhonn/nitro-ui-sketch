#pragma once

namespace sketch {

/** One platform touch sample in view points. */
struct TouchSample {
  float x = 0;
  float y = 0;
  /** Seconds, monotonic. */
  double time = 0;
  /** 0..1; negative when the device reports none. */
  float force = -1;
  /** Radians; PI/2 is perpendicular to the screen. */
  float altitude = 1.5707964f;
  /** Radians, 0 along +x, clockwise positive. */
  float azimuth = 0;
  bool stylus = false;
};

} // namespace sketch
