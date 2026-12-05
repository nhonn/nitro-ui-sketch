import type { ReactElement } from 'react'
import { Image } from 'nitro-ui-renderer'
import redoIcon from '../assets/redo.svg'
import undoIcon from '../assets/undo.svg'
import type { ToolPickerTheme } from './ToolPickerTheme'

/** The undo (`undo-2`) or redo (`redo-2`) line icon from Kubai Icons, in the theme's foreground colour. */
export function HistoryIcon({
  action,
  size,
  theme,
}: {
  action: 'undo' | 'redo'
  size: number
  theme: ToolPickerTheme
}): ReactElement {
  return (
    <Image
      image={action === 'undo' ? undoIcon : redoIcon}
      resizeMode="contain"
      layout={{ width: size, height: size }}
      style={{ tintColor: theme.foreground }}
    />
  )
}
