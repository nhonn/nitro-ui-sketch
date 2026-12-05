import type { ToolPicker } from './ToolPicker'

/** Text shown by {@linkcode ToolPicker}, for localization. */
export interface ToolPickerLabels {
  /** Eraser mode that removes whole strokes. */
  strokeEraser: string
  /** Eraser mode that removes only the touched parts of strokes. */
  pixelEraser: string
}

/** The English {@linkcode ToolPickerLabels} {@linkcode ToolPicker} uses by default. */
export const defaultToolPickerLabels = {
  strokeEraser: 'Object',
  pixelEraser: 'Pixel',
} as const satisfies ToolPickerLabels
