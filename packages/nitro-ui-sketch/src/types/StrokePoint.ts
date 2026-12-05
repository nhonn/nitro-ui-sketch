/** One sample of a stroke, in content space (points). */
export interface StrokePoint {
  /** Horizontal position in content points. */
  x: number
  /** Vertical position in content points. */
  y: number
  /** Seconds since the stroke began. */
  timeOffset: number
  /** Rendered diameter at this point, in content points. */
  size: number
  /** Normalised pressure from 0 to 1; 1 when the device reports none. */
  force: number
  /** Stylus azimuth in radians, 0 along +x, clockwise positive. */
  azimuth: number
  /** Stylus altitude in radians; `Math.PI / 2` is perpendicular to the screen. */
  altitude: number
}
