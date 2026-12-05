import { useLayoutEffect, useState, type ReactElement } from 'react'
import type { SharedViewProps } from 'nitro-ui-renderer'
import type { Drawing } from '../specs/Drawing.nitro'
import { HistoryIcon } from './HistoryIcon'
import { Surface } from './Surface'
import { ToolPickerButton } from './ToolPickerButton'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'

/** Props of {@linkcode UndoRedoControls}. */
export interface UndoRedoControlsProps {
  /** The drawing to undo and redo. Each button is disabled while its action would do nothing. */
  drawing: Drawing
  /** Places redo beside (`'row'`) or below (`'column'`) undo. @default 'row' */
  direction?: 'row' | 'column'
  /** Button diameter in points. @default 32 */
  buttonSize?: number
  /** Colours and material. Default: the preset for the current colour scheme. */
  theme?: ToolPickerTheme
  /** Layout of the panel holding the two buttons. */
  layout?: SharedViewProps['layout']
}

/**
 * Undo and redo buttons for a {@linkcode Drawing} on a panel styled like the tool picker's bar,
 * for layouts that keep them apart from the picker (whose `items` can leave them out).
 *
 * @example
 * ```tsx
 * <UndoRedoControls drawing={drawing} layout={{ position: 'absolute', top: 16, right: 16 }} />
 * ```
 */
export function UndoRedoControls({
  drawing,
  direction = 'row',
  buttonSize = 32,
  theme,
  layout,
}: UndoRedoControlsProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  const history = useHistory(drawing)
  const padding = 6
  return (
    <Surface
      theme={resolved}
      cornerRadius={Math.min(resolved.cornerRadius, buttonSize / 2 + padding)}
      layout={{ flexDirection: direction, gap: padding, padding: padding, ...layout }}
    >
      <ToolPickerButton
        size={buttonSize}
        disabled={!history.canUndo}
        onPress={() => drawing.undo()}
        theme={resolved}
      >
        <HistoryIcon action="undo" size={buttonSize * 0.6} theme={resolved} />
      </ToolPickerButton>
      <ToolPickerButton
        size={buttonSize}
        disabled={!history.canRedo}
        onPress={() => drawing.redo()}
        theme={resolved}
      >
        <HistoryIcon action="redo" size={buttonSize * 0.6} theme={resolved} />
      </ToolPickerButton>
    </Surface>
  )
}

export interface History {
  canUndo: boolean
  canRedo: boolean
}

/** Whether `drawing` can undo and redo; follows its changes. Both false without a drawing. */
export function useHistory(drawing: Drawing | undefined): History {
  const [history, setHistory] = useState<History>({ canUndo: false, canRedo: false })
  useLayoutEffect(() => {
    if (drawing === undefined) {
      return undefined
    }
    const sync = () => setHistory({ canUndo: drawing.canUndo, canRedo: drawing.canRedo })
    sync()
    const subscription = drawing.addOnChangeListener(sync)
    return () => subscription.remove()
  }, [drawing])
  return history
}
