import type { Rect } from './Rect'

/** Options for {@linkcode Drawing.toSvg} and {@linkcode Drawing.toPdf}. */
export interface VectorExportOptions {
  /** Content area to export. Defaults to the bounds of all strokes. */
  rect?: Rect
  /** Background as `0xRRGGBBAA`. Defaults to none. */
  backgroundColor?: number
}
