import type { InkType } from './InkType'

/** The look of a stroke. */
export interface Ink {
  /** Ink family. */
  type: InkType
  /** Colour as `0xRRGGBBAA`. */
  color: number
  /** Nominal width in content points; must be above zero. */
  width: number
}
