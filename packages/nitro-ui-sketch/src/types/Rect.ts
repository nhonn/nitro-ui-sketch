/** An axis-aligned rectangle in content points. */
export interface Rect {
  /** Left edge. */
  x: number
  /** Top edge. */
  y: number
  /** Width; zero for an empty rect. */
  width: number
  /** Height; zero for an empty rect. */
  height: number
}
