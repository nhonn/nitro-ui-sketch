import { Android, iOS } from 'nitro-core'
import type { View } from 'nitro-ui-renderer/hybrids'

export * from '#nitro/SketchCanvasView'

/** Native ink canvas view. Use `SketchCanvas` instead of this class. */
@iOS({ language: 'swift', implementation: { className: 'HybridSketchCanvasView' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridSketchCanvasView' } })
export declare class SketchCanvasView extends View {
  public constructor()
  /** Token for `CanvasController.forEngine`. */
  readonly engineId: number
}
