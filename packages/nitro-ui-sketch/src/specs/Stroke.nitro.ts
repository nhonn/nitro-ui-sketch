import { Android, iOS, type HybridObject } from 'nitro-core'
import type { Ink } from '../types/Ink'
import type { Rect } from '../types/Rect'
import type { StrokePoint } from '../types/StrokePoint'

export * from '#nitro/Stroke'

/** An immutable stroke. Create strokes with {@linkcode Drawing.addStroke} or by drawing on a canvas. */
@iOS({
  language: 'c++',
  implementation: { className: 'HybridStroke', include: '<NitroUiSketch/HybridStroke.hpp>' },
})
@Android({
  language: 'c++',
  implementation: { className: 'HybridStroke', include: '<NitroUiSketch/HybridStroke.hpp>' },
})
export declare class Stroke extends HybridObject {
  /** Unique within the process; not persisted by serialization. */
  readonly id: number
  /** The stroke's ink. */
  readonly ink: Ink
  /** Bounds of the rendered stroke in content points. */
  readonly bounds: Rect
  /** Number of points; at least 1. */
  readonly pointCount: number
  /** Copies the stroke's points. */
  getPoints(): StrokePoint[]
}
