import type { ImageFormat } from './ImageFormat'
import type { Rect } from './Rect'

/** Options for {@linkcode Drawing.toImage}. */
export interface ImageExportOptions {
  /** Encoding of the returned bytes. */
  format: ImageFormat
  /** JPEG quality from 0 to 100; ignored for PNG. */
  quality: number
  /** Pixels per content point; must be above zero. At most 8192 pixels per side. */
  scale: number
  /** Content area to export. Defaults to the bounds of all strokes. */
  rect?: Rect
  /** Background as `0xRRGGBBAA`. Defaults to transparent for PNG and white for JPEG. */
  backgroundColor?: number
}
