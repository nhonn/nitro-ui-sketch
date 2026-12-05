import type { ReactElement } from 'react'
import { View, type ColorValue } from 'nitro-ui-renderer'
import type { InstrumentWidths } from './InstrumentWidths'
import type { ToolPicker } from './ToolPicker'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'
import { usePress } from './usePress'

const cellSize = 36
const cellGap = 8
const glyphBox = 24
const thinnestGlyph = 1.5
const thickestGlyph = 6
/** Handwritten squiggle through these points in a {@linkcode glyphBox}-point square. */
const squigglePoints = [
  { x: 3, y: 15 },
  { x: 6, y: 8 },
  { x: 8.5, y: 6 },
  { x: 9.5, y: 12 },
  { x: 9.5, y: 18 },
  { x: 12.5, y: 10 },
  { x: 16, y: 7 },
  { x: 17, y: 12 },
  { x: 17, y: 18 },
  { x: 21, y: 15 },
] as const
const samplesPerSpan = 3

interface Segment {
  centerX: number
  centerY: number
  length: number
  /** Clockwise from the x axis, in degrees. */
  angle: number
}

/** The squiggle as straight segments of a Catmull-Rom spline through {@linkcode squigglePoints}. */
const squiggle: readonly Segment[] = (() => {
  const samples: { x: number; y: number }[] = []
  const last = squigglePoints.length - 1
  squigglePoints.forEach((current, index) => {
    if (index === last) {
      samples.push(current)
      return
    }
    const before = squigglePoints[Math.max(0, index - 1)] ?? current
    const next = squigglePoints[index + 1] ?? current
    const after = squigglePoints[Math.min(last, index + 2)] ?? next
    for (let step = 0; step < samplesPerSpan; step++) {
      const t = step / samplesPerSpan
      const spline = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b +
          (c - a) * t +
          (2 * a - 5 * b + 4 * c - d) * t * t +
          (3 * b - a - 3 * c + d) * t * t * t)
      samples.push({
        x: spline(before.x, current.x, next.x, after.x),
        y: spline(before.y, current.y, next.y, after.y),
      })
    }
  })
  return samples.slice(1).map((end, index) => {
    const start = samples[index] ?? end
    const dx = end.x - start.x
    const dy = end.y - start.y
    return {
      centerX: (start.x + end.x) / 2,
      centerY: (start.y + end.y) / 2,
      length: Math.hypot(dx, dy),
      angle: (Math.atan2(dy, dx) * 180) / Math.PI,
    }
  })
})()

/** Width in points of a {@linkcode StrokeWidthPicker} with `count` widths. */
export function strokeWidthPickerLength(count: number): number {
  return count * cellSize + Math.max(0, count - 1) * cellGap
}

/** Props of {@linkcode StrokeWidthPicker}. */
export interface StrokeWidthPickerProps {
  /** Widths in content points, thinnest first, such as one entry of {@linkcode InstrumentWidths}. */
  widths: readonly number[]
  /** The width to highlight. Omit when none of the widths is current. */
  selectedWidth?: number
  /** Called with the tapped width. */
  onSelectWidth: (width: number) => void
  /** Colours of the glyphs and the highlight. Default: the preset for the current colour scheme. */
  theme?: ToolPickerTheme
}

/**
 * A row of squiggles that thicken with each width, as in {@linkcode ToolPicker}'s options card;
 * the selected one is inverted in a rounded square.
 * Thickness follows the order of `widths`, not their values, so any range reads evenly.
 */
export function StrokeWidthPicker({
  widths,
  selectedWidth,
  onSelectWidth,
  theme,
}: StrokeWidthPickerProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  const steps = Math.max(1, widths.length - 1)
  return (
    <View layout={{ flexDirection: 'row', gap: cellGap }}>
      {widths.map((width, index) => (
        <WidthCell
          key={width}
          width={width}
          thickness={thinnestGlyph + ((thickestGlyph - thinnestGlyph) * index) / steps}
          selected={width === selectedWidth}
          onSelectWidth={onSelectWidth}
          theme={resolved}
        />
      ))}
    </View>
  )
}

interface WidthCellProps {
  width: number
  thickness: number
  selected: boolean
  onSelectWidth: (width: number) => void
  theme: ToolPickerTheme
}

function WidthCell({
  width,
  thickness,
  selected,
  onSelectWidth,
  theme,
}: WidthCellProps): ReactElement {
  const gestures = usePress(() => onSelectWidth(width))
  return (
    <View
      gestureRecognizers={gestures}
      layout={{ width: cellSize, height: cellSize, alignItems: 'center', justifyContent: 'center' }}
      style={{ cornerRadius: 8, background: selected ? theme.foreground : undefined }}
    >
      <Squiggle thickness={thickness} color={selected ? theme.background : theme.foreground} />
    </View>
  )
}

/** The squiggle drawn as overlapping capsules, which join into one stroke with round caps. */
function Squiggle({ thickness, color }: { thickness: number; color: ColorValue }): ReactElement {
  return (
    <View layout={{ width: glyphBox, height: glyphBox }}>
      {squiggle.map((segment, index) => (
        <View
          key={index}
          layout={{
            position: 'absolute',
            left: segment.centerX - (segment.length + thickness) / 2,
            top: segment.centerY - thickness / 2,
            width: segment.length + thickness,
            height: thickness,
          }}
          style={{ background: color, cornerRadius: thickness / 2, rotate: segment.angle }}
        />
      ))}
    </View>
  )
}
