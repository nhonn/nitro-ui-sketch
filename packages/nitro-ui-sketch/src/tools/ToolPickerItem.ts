import type { Instrument } from './Instrument'
import type { ToolPicker } from './ToolPicker'

/**
 * A control in a {@linkcode ToolPicker} bar: an {@linkcode Instrument}, the ruler toggle, the undo or redo button,
 * the colour swatches, or the custom colour button.
 */
export type ToolPickerItem = Instrument | 'ruler' | 'undo' | 'redo' | 'swatches' | 'colorPicker'

/** The items {@linkcode ToolPicker} shows by default, in bar order. */
export const defaultToolPickerItems = [
  'undo',
  'redo',
  'pen',
  'monoline',
  'fountainPen',
  'marker',
  'pencil',
  'crayon',
  'watercolor',
  'eraser',
  'lasso',
  'ruler',
  'swatches',
  'colorPicker',
] as const satisfies readonly ToolPickerItem[]

/** Whether `item` is an {@linkcode Instrument}. */
export function isInstrument(item: ToolPickerItem): item is Instrument {
  return (
    item !== 'ruler' &&
    item !== 'undo' &&
    item !== 'redo' &&
    item !== 'swatches' &&
    item !== 'colorPicker'
  )
}
