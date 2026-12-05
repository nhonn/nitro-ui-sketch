import type { StrokeWidthPicker } from './StrokeWidthPicker'
import type { ToolPicker } from './ToolPicker'

/**
 * Stroke widths in content points offered by {@linkcode ToolPicker} for each ink family and the pixel eraser,
 * thinnest first. Shown by {@linkcode StrokeWidthPicker}.
 */
export interface InstrumentWidths {
  /** Pen widths. */
  pen: readonly number[]
  /** Marker widths. */
  marker: readonly number[]
  /** Pencil widths. */
  pencil: readonly number[]
  /** Monoline widths. */
  monoline: readonly number[]
  /** Fountain pen widths. */
  fountainPen: readonly number[]
  /** Watercolor widths. */
  watercolor: readonly number[]
  /** Crayon widths. */
  crayon: readonly number[]
  /** Pixel eraser diameters. */
  eraser: readonly number[]
}

/** The {@linkcode InstrumentWidths} {@linkcode ToolPicker} uses by default. */
export const defaultInstrumentWidths = {
  pen: [1, 2, 4, 7, 12],
  marker: [8, 14, 20, 28, 36],
  pencil: [1, 2, 3, 5, 8],
  monoline: [1, 2, 3, 5, 8],
  fountainPen: [2, 4, 6, 9, 14],
  watercolor: [10, 18, 28, 40, 56],
  crayon: [4, 7, 10, 15, 22],
  eraser: [8, 16, 28, 44, 64],
} as const satisfies InstrumentWidths
