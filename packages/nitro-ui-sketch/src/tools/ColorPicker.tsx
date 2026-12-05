import { useState, type ReactElement } from 'react'
import { Text, View } from 'nitro-ui-renderer'
import { fromHsba, toHsba, type Hsba } from './hsba'
import { horizontal, Slider } from './Slider'
import type { ToolPicker } from './ToolPicker'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'
import { usePress } from './usePress'

const hueStops = [0, 1, 2, 3, 4, 5, 6].map((step) =>
  fromHsba({ hue: step / 6, saturation: 1, brightness: 1, alpha: 1 }),
)

/** Props of {@linkcode ColorPicker}. */
export interface ColorPickerProps {
  /** The colour to edit, as `0xRRGGBBAA`. */
  color: number
  /** Called with the new colour, as `0xRRGGBBAA`, while a slider is dragged. */
  onSelectColor: (color: number) => void
  /** Slider length in points. @default 240 */
  width?: number
  /** Colours of the slider outlines. Default: the preset for the current colour scheme. */
  theme?: ToolPickerTheme
}

/**
 * Hue, saturation, brightness and opacity sliders for any colour, as in {@linkcode ToolPicker}'s colour card.
 * Drag a slider's track to move its thumb.
 */
export function ColorPicker({
  color,
  onSelectColor,
  width = 240,
  theme,
}: ColorPickerProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  // Hue survives grays and black, which a round trip through `color` would lose.
  const [source, setSource] = useState(color)
  const [hsba, setHsba] = useState(() => toHsba(color))
  if (color !== source) {
    setSource(color)
    setHsba(toHsba(color))
  }

  const update = (change: Partial<Hsba>) => {
    const next = { ...hsba, ...change }
    const packed = fromHsba(next)
    setHsba(next)
    setSource(packed)
    onSelectColor(packed)
  }
  const sliderProps = { length: width, thumbColor: color, theme: resolved }

  return (
    <View layout={{ gap: 10 }}>
      <Slider
        {...sliderProps}
        value={hsba.hue}
        onChange={(hue) => update({ hue: hue })}
        track={horizontal(hueStops)}
        thumbColor={fromHsba({ hue: hsba.hue, saturation: 1, brightness: 1, alpha: 1 })}
      />
      <Slider
        {...sliderProps}
        value={hsba.saturation}
        onChange={(saturation) => update({ saturation: saturation })}
        track={horizontal([
          fromHsba({ ...hsba, saturation: 0, alpha: 1 }),
          fromHsba({ ...hsba, saturation: 1, alpha: 1 }),
        ])}
      />
      <Slider
        {...sliderProps}
        value={hsba.brightness}
        onChange={(brightness) => update({ brightness: brightness })}
        track={horizontal([0x000000ff, fromHsba({ ...hsba, brightness: 1, alpha: 1 })])}
      />
      <Slider
        {...sliderProps}
        value={hsba.alpha}
        onChange={(alpha) => update({ alpha: alpha })}
        track={horizontal([fromHsba({ ...hsba, alpha: 0 }), fromHsba({ ...hsba, alpha: 1 })])}
        checkerboard={true}
      />
    </View>
  )
}

/** Props of {@linkcode CustomColorButton}. */
interface CustomColorButtonProps {
  /** The current colour when it is not one of the palette swatches; fills the button. Undefined shows a plus. */
  customColor: number | undefined
  onPress: () => void
  size: number
  theme: ToolPickerTheme
}

/** A swatch-sized button with a rainbow rim that opens {@linkcode ColorPicker}. */
export function CustomColorButton({
  customColor,
  onPress,
  size,
  theme,
}: CustomColorButtonProps): ReactElement {
  const gestures = usePress(onPress)
  const fill = size - 8
  return (
    <View
      gestureRecognizers={gestures}
      layout={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      style={{
        cornerRadius: size / 2,
        background: { ...horizontal(hueStops), start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
      }}
    >
      <View
        layout={{ width: fill, height: fill, alignItems: 'center', justifyContent: 'center' }}
        style={{
          cornerRadius: fill / 2,
          background: customColor ?? theme.controlBackground,
        }}
      >
        {customColor === undefined ? (
          <Text fontSize={fill * 0.7} fontWeight="semibold" color={theme.foreground}>
            +
          </Text>
        ) : null}
      </View>
    </View>
  )
}
