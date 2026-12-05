import type { EraserMode } from './EraserMode'
import type { InkType } from './InkType'

/** The active canvas tool. Widths are in content points. */
export type Tool =
  | {
      /** Draws strokes. */
      type: 'ink'
      /** Ink family. */
      ink: InkType
      /** Colour as `0xRRGGBBAA`. */
      color: number
      /** Nominal width in content points. */
      width: number
    }
  | {
      /** Erases strokes. */
      type: 'eraser'
      /** Whole strokes or parts of strokes. */
      mode: EraserMode
      /** Eraser diameter in content points. */
      width: number
    }
  | {
      /** Selects strokes by drawing a loop around them; drag the selection to move it. */
      type: 'lasso'
    }
