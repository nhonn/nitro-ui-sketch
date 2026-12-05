import type { ReactElement } from 'react'
import { View, type ColorValue } from 'nitro-ui-renderer'
import type { InstrumentWidths } from './InstrumentWidths'
import type { ToolPicker } from './ToolPicker'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'
import { usePress } from './usePress'

const cellSize = 36
const smallestDot = 4
const largestDot = 20

/** Props of {@linkcode StrokeWidthPicker}. */
export interface StrokeWidthPickerProps {
  /** Widths in content points, thinnest first, such as one entry of {@linkcode InstrumentWidths}. */
  widths: readonly number[]
  /** The width to highlight. Omit when none of the widths is current. */
  selectedWidth?: number
  /** Colour of the dots, usually the ink colour. */
  color: ColorValue
  /** Called with the tapped width. */
  onSelectWidth: (width: number) => void
  /** Colours of the highlight. Default: the preset for the current colour scheme. */
  theme?: ToolPickerTheme
}

/**
 * A row of dots that grow with each width, as in {@linkcode ToolPicker}'s options card.
 * Dot sizes follow the order of `widths`, not their values, so any range reads evenly.
 */
export function StrokeWidthPicker({
  widths,
  selectedWidth,
  color,
  onSelectWidth,
  theme,
}: StrokeWidthPickerProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  const steps = Math.max(1, widths.length - 1)
  return (
    <View layout={{ flexDirection: 'row', gap: 4 }}>
      {widths.map((width, index) => (
        <WidthCell
          key={width}
          width={width}
          dotSize={smallestDot + ((largestDot - smallestDot) * index) / steps}
          selected={width === selectedWidth}
          color={color}
          onSelectWidth={onSelectWidth}
          theme={resolved}
        />
      ))}
    </View>
  )
}

interface WidthCellProps {
  width: number
  dotSize: number
  selected: boolean
  color: ColorValue
  onSelectWidth: (width: number) => void
  theme: ToolPickerTheme
}

function WidthCell({
  width,
  dotSize,
  selected,
  color,
  onSelectWidth,
  theme,
}: WidthCellProps): ReactElement {
  const gestures = usePress(() => onSelectWidth(width))
  return (
    <View
      gestureRecognizers={gestures}
      layout={{
        width: cellSize,
        height: cellSize,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
      }}
      style={{
        cornerRadius: cellSize / 2,
        background: selected ? theme.controlBackground : undefined,
        borderColor: selected ? theme.accent : 0x00000000,
      }}
    >
      <View
        layout={{ width: dotSize, height: dotSize }}
        style={{ background: color, cornerRadius: dotSize / 2 }}
      />
    </View>
  )
}
