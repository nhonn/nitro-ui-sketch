import type { ReactElement } from 'react'
import { View } from 'nitro-ui-renderer'
import type { ToolPicker } from './ToolPicker'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'
import { usePress } from './usePress'

/** Colours {@linkcode ToolPicker} offers by default, as `0xRRGGBBAA`. */
export const defaultPaletteColors: readonly number[] = [
  0x000000ff, 0x007affff, 0x34c759ff, 0xffcc00ff, 0xff3b30ff, 0xaf52deff,
]

/** Props of {@linkcode ColorPalette}. */
export interface ColorPaletteProps {
  /** Swatch colours as `0xRRGGBBAA`, in reading order. */
  colors: readonly number[]
  /** The colour to ring. Omit when none of the swatches is current. */
  selectedColor?: number
  /** Called with the tapped swatch's colour. */
  onSelectColor: (color: number) => void
  /** Number of rows; swatches fill rows left to right. @default 2 */
  rows?: number
  /** Swatch diameter in points, including the selection ring. @default 30 */
  swatchSize?: number
  /** Colours of the swatch outlines. Default: the preset for the current colour scheme. */
  theme?: ToolPickerTheme
}

/** A grid of round colour swatches; the selected one gets a ring in its own colour. Used by {@linkcode ToolPicker}. */
export function ColorPalette({
  colors,
  selectedColor,
  onSelectColor,
  rows = 2,
  swatchSize = 30,
  theme,
}: ColorPaletteProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  const columns = Math.max(1, Math.ceil(colors.length / Math.max(1, rows)))
  const grid: number[][] = []
  for (const [index, color] of colors.entries()) {
    const row = grid[Math.floor(index / columns)]
    if (row === undefined) {
      grid.push([color])
    } else {
      row.push(color)
    }
  }
  return (
    <View layout={{ gap: 4 }}>
      {grid.map((row, rowIndex) => (
        <View key={rowIndex} layout={{ flexDirection: 'row', gap: 4 }}>
          {row.map((color, columnIndex) => (
            <Swatch
              key={columnIndex}
              color={color}
              size={swatchSize}
              selected={color === selectedColor}
              onSelectColor={onSelectColor}
              theme={resolved}
            />
          ))}
        </View>
      ))}
    </View>
  )
}

interface SwatchProps {
  color: number
  size: number
  selected: boolean
  onSelectColor: (color: number) => void
  theme: ToolPickerTheme
}

function Swatch({ color, size, selected, onSelectColor, theme }: SwatchProps): ReactElement {
  const gestures = usePress(() => onSelectColor(color))
  const fill = selected ? size - 9 : size - 3
  return (
    <View
      gestureRecognizers={gestures}
      layout={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
      }}
      style={{ cornerRadius: size / 2, borderColor: selected ? color : 0x00000000 }}
    >
      <View
        layout={{ width: fill, height: fill, borderWidth: 0.5 }}
        style={{ background: color, cornerRadius: fill / 2, borderColor: theme.separator }}
      />
    </View>
  )
}
