import type { Tool } from '../types/Tool'
import type { ToolPicker } from './ToolPicker'

/**
 * An instrument shown by {@linkcode ToolPicker}: one per ink family, the eraser, and the lasso.
 * Each instrument edits one kind of {@linkcode Tool}.
 */
export type Instrument =
  | 'pen'
  | 'marker'
  | 'pencil'
  | 'monoline'
  | 'fountainPen'
  | 'watercolor'
  | 'crayon'
  | 'eraser'
  | 'lasso'
