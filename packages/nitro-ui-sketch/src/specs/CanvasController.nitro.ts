import { Android, iOS, type HybridObject } from 'nitro-core'
import type { DrawingPolicy } from '../types/DrawingPolicy'
import type { EraserMode } from '../types/EraserMode'
import type { Ink } from '../types/Ink'
import type { ListenerSubscription } from '../types/ListenerSubscription'
import type { Size } from '../types/Size'
import type { Viewport } from '../types/Viewport'
import type { Drawing } from './Drawing.nitro'
import type { Stroke } from './Stroke.nitro'

export * from '#nitro/CanvasController'

/** Controls one mounted canvas: its drawing, tool, zoom and selection. */
@iOS({
  language: 'c++',
  implementation: {
    className: 'HybridCanvasController',
    include: '<NitroUiSketch/HybridCanvasController.hpp>',
  },
})
@Android({
  language: 'c++',
  implementation: {
    className: 'HybridCanvasController',
    include: '<NitroUiSketch/HybridCanvasController.hpp>',
  },
})
export declare class CanvasController extends HybridObject {
  /** Returns the controller of a canvas view's engine. Throws when no such engine exists. */
  static forEngine(engineId: number): CanvasController
  /** The drawing shown and edited by the canvas. */
  drawing: Drawing
  /** Which touches draw. Default `anyInput`. */
  drawingPolicy: DrawingPolicy
  /** Smallest zoom. Default 1. */
  minimumZoom: number
  /** Largest zoom. Default 1, which disables zooming. */
  maximumZoom: number
  /** Scrollable content size in points; `undefined` uses the view's own size. */
  contentSize?: Size
  /**
   * Shows the ruler, a straightedge over the canvas. Strokes started on it or near an edge follow that edge.
   * Drag it with one finger, turn it with two; it rests on multiples of 45°. Default `false`.
   */
  rulerActive: boolean
  /** The visible part of the content. */
  readonly viewport: Viewport
  /** Number of selected strokes. */
  readonly selectedStrokeCount: number
  /** Draws with `ink`. Throws when `ink.width` is not above zero. */
  setInkingTool(ink: Ink): void
  /** Erases with a circle of diameter `width` content points. */
  setEraserTool(mode: EraserMode, width: number): void
  /** Selects strokes with a lasso. */
  setLassoTool(): void
  /** Scrolls and zooms; the value is clamped to the zoom limits and the content size. */
  setViewport(viewport: Viewport): void
  /** Selected strokes, back to front. */
  getSelection(): Stroke[]
  /** Selects strokes of the canvas's drawing; others are ignored. */
  setSelection(strokes: Stroke[]): void
  /** Removes the selected strokes as one undo step. */
  deleteSelection(): void
  /** Copies the selection, offset by 16 points, and selects the copies. */
  duplicateSelection(): void
  /** Recolours the selection (`0xRRGGBBAA`) as one undo step. */
  setSelectionColor(color: number): void
  /** Called when the number of selected strokes changes. */
  addOnSelectionChangeListener(
    listener: (selectedStrokeCount: number) => void,
  ): ListenerSubscription
  /** Called when the viewport changes. */
  addOnViewportChangeListener(listener: (viewport: Viewport) => void): ListenerSubscription
  /** Called when a finger or stylus first touches the canvas, whether it then draws, pans or moves the ruler. */
  addOnTouchDownListener(listener: () => void): ListenerSubscription
}
