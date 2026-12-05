import { Android, iOS, type HybridObject } from 'nitro-core'
import type { ImageExportOptions } from '../types/ImageExportOptions'
import type { Ink } from '../types/Ink'
import type { ListenerSubscription } from '../types/ListenerSubscription'
import type { Rect } from '../types/Rect'
import type { StrokePoint } from '../types/StrokePoint'
import type { VectorExportOptions } from '../types/VectorExportOptions'
import type { Stroke } from './Stroke.nitro'

export * from '#nitro/Drawing'

/**
 * An ordered list of strokes with undo history. Works without a canvas: build strokes,
 * serialize them and export them headless. Mutate it on the JavaScript thread only.
 */
@iOS({
  language: 'c++',
  implementation: { className: 'HybridDrawing', include: '<NitroUiSketch/HybridDrawing.hpp>' },
})
@Android({
  language: 'c++',
  implementation: { className: 'HybridDrawing', include: '<NitroUiSketch/HybridDrawing.hpp>' },
})
export declare class Drawing extends HybridObject {
  /** Creates an empty drawing. */
  public constructor()
  /** Restores a drawing from {@linkcode Drawing.toData} output. Throws on invalid data. */
  static fromData(data: ArrayBuffer): Drawing
  /** Number of strokes. */
  readonly strokeCount: number
  /** Union of all stroke bounds; a zero rect when empty. */
  readonly bounds: Rect
  /** Whether {@linkcode Drawing.undo} would change the drawing. */
  readonly canUndo: boolean
  /** Whether {@linkcode Drawing.redo} would change the drawing. */
  readonly canRedo: boolean
  /** Strokes from back to front. */
  getStrokes(): Stroke[]
  /** Appends a stroke. Throws when `points` is empty or holds non-finite values. */
  addStroke(ink: Ink, points: StrokePoint[]): Stroke
  /** Removes a stroke; returns `false` if it is not in this drawing. */
  removeStroke(stroke: Stroke): boolean
  /** Removes every stroke as one undo step. */
  clear(): void
  /** Reverts the last change; returns `false` when there is nothing to undo. Keeps 100 steps. */
  undo(): boolean
  /** Reapplies the last undone change; returns `false` when there is nothing to redo. */
  redo(): boolean
  /** Returns a drawing with the same strokes, an empty history and no listeners. */
  copy(): Drawing
  /** Serializes the strokes into a compact binary format. */
  toData(): ArrayBuffer
  /** Renders the strokes to PNG or JPEG bytes off the JavaScript thread. */
  toImage(options: ImageExportOptions): Promise<ArrayBuffer>
  /** Renders the strokes to an SVG document off the JavaScript thread. */
  toSvg(options: VectorExportOptions): Promise<string>
  /** Renders the strokes to a one-page PDF off the JavaScript thread. */
  toPdf(options: VectorExportOptions): Promise<ArrayBuffer>
  /** Called after each change, including undo and redo. */
  addOnChangeListener(listener: () => void): ListenerSubscription
}
