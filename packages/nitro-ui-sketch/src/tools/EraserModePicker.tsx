import type { ReactElement } from 'react'
import { Application, Text, View, type BoxShadow } from 'nitro-ui-renderer'
import type { EraserMode } from '../types/EraserMode'
import type { ToolPicker } from './ToolPicker'
import { defaultToolPickerLabels, type ToolPickerLabels } from './ToolPickerLabels'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'
import { usePress } from './usePress'

const selectedShadow: readonly BoxShadow[] = [
  { offsetX: 0, offsetY: 1, blurRadius: 3, color: 0x0000001f },
]

/** Props of {@linkcode EraserModePicker}. */
export interface EraserModePickerProps {
  /** The current mode. */
  mode: EraserMode
  /** Called with the tapped mode. */
  onSelectMode: (mode: EraserMode) => void
  /** Segment titles. @default defaultToolPickerLabels */
  labels?: ToolPickerLabels
  /** Colours. Default: the preset for the current colour scheme. */
  theme?: ToolPickerTheme
}

/** A segmented control choosing between the stroke and pixel eraser, as in {@linkcode ToolPicker}'s options card. */
export function EraserModePicker({
  mode,
  onSelectMode,
  labels = defaultToolPickerLabels,
  theme,
}: EraserModePickerProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  return (
    <View
      layout={{ flexDirection: 'row', padding: 2, alignSelf: 'stretch' }}
      style={{ background: resolved.controlBackground, cornerRadius: 9 }}
    >
      <Segment
        title={labels.strokeEraser}
        selected={mode === 'stroke'}
        onPress={() => onSelectMode('stroke')}
        theme={resolved}
      />
      <Segment
        title={labels.pixelEraser}
        selected={mode === 'pixel'}
        onPress={() => onSelectMode('pixel')}
        theme={resolved}
      />
    </View>
  )
}

interface SegmentProps {
  title: string
  selected: boolean
  onPress: () => void
  theme: ToolPickerTheme
}

function Segment({ title, selected, onPress, theme }: SegmentProps): ReactElement {
  const gestures = usePress(onPress)
  return (
    <View
      gestureRecognizers={gestures}
      layout={{ flex: 1, alignItems: 'center', paddingVertical: 6, paddingHorizontal: 14 }}
      style={{
        cornerRadius: 7,
        background: selected ? theme.selectedControlBackground : undefined,
        boxShadow: selected && Application.supportsShadows ? selectedShadow : [],
      }}
    >
      <Text fontSize={13} fontWeight={selected ? 'semibold' : 'medium'} color={theme.foreground}>
        {title}
      </Text>
    </View>
  )
}
