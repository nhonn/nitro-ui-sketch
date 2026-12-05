import { useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import {
  GestureRecognizerState,
  PanGestureRecognizer,
  View,
  type ColorValue,
  type LinearGradientBackground,
} from 'nitro-ui-renderer'
import type { ToolPickerTheme } from './ToolPickerTheme'

/** Height of a {@linkcode Slider} and diameter of its thumb, in points. */
export const sliderHeight = 28
const checkerSize = sliderHeight / 4
const checkerLight = 0xffffffff
const checkerDark = 0xd1d1d6ff

/** A left-to-right gradient through `colors`. */
export function horizontal(colors: ColorValue[]): LinearGradientBackground {
  return {
    type: 'linear-gradient',
    colors: colors,
    start: { x: 0, y: 0.5 },
    end: { x: 1, y: 0.5 },
  }
}

/** One row of the checkerboard as hard-stop gradient bands, starting with `first`. */
function checkerRow(
  length: number,
  first: ColorValue,
  second: ColorValue,
): LinearGradientBackground {
  const cells = Math.ceil(length / checkerSize)
  const colors: ColorValue[] = []
  const locations: number[] = []
  for (let cell = 0; cell < cells; cell++) {
    const color = cell % 2 === 0 ? first : second
    colors.push(color, color)
    locations.push((cell * checkerSize) / length, Math.min(1, ((cell + 1) * checkerSize) / length))
  }
  return { ...horizontal(colors), locations: locations }
}

interface SliderProps {
  /** Thumb position from 0 to 1. */
  value: number
  onChange: (value: number) => void
  track: LinearGradientBackground
  /** Draws a checkerboard behind `track`, for tracks that fade to transparent. */
  checkerboard?: boolean
  thumbColor: ColorValue
  length: number
  theme: ToolPickerTheme
}

/** A capsule track with a round thumb; drag anywhere on the track to move the thumb. */
export function Slider({
  value,
  onChange,
  track,
  checkerboard = false,
  thumbColor,
  length,
  theme,
}: SliderProps): ReactElement {
  const travel = Math.max(1, length - sliderHeight)
  const latest = useRef({ value: value, onChange: onChange, travel: travel })
  useLayoutEffect(() => {
    latest.current = { value: value, onChange: onChange, travel: travel }
  })
  const [gestures] = useState(() => {
    const pan = new PanGestureRecognizer()
    let start = 0
    pan.onPan = (recognizer, view) => {
      const state = recognizer.state
      if (state === GestureRecognizerState.Began) {
        start = latest.current.value
      }
      if (state === GestureRecognizerState.Began || state === GestureRecognizerState.Changed) {
        const moved = recognizer.translation(view).x / latest.current.travel
        latest.current.onChange(Math.min(1, Math.max(0, start + moved)))
      }
    }
    return [pan]
  })
  return (
    <View gestureRecognizers={gestures} layout={{ width: length, height: sliderHeight }}>
      <View
        layout={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' }}
        style={{ cornerRadius: sliderHeight / 2 }}
      >
        {checkerboard
          ? [0, 1, 2, 3].map((row) => (
              <View
                key={row}
                layout={{ height: checkerSize }}
                style={{
                  background:
                    row % 2 === 0
                      ? checkerRow(length, checkerLight, checkerDark)
                      : checkerRow(length, checkerDark, checkerLight),
                }}
              />
            ))
          : null}
        <View
          layout={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
          style={{ background: track }}
        />
      </View>
      <View
        layout={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderWidth: 0.5 }}
        style={{ cornerRadius: sliderHeight / 2, borderColor: theme.separator }}
      />
      <View
        layout={{
          position: 'absolute',
          top: 0,
          left: value * travel,
          width: sliderHeight,
          height: sliderHeight,
          borderWidth: 3,
        }}
        style={{
          background: thumbColor,
          cornerRadius: sliderHeight / 2,
          borderColor: 0xffffffff,
          boxShadow: [{ offsetX: 0, offsetY: 1, blurRadius: 3, color: 0x00000059 }],
        }}
      />
    </View>
  )
}
