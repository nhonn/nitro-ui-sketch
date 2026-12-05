import { useLayoutEffect, useRef, type ReactElement, type ReactNode } from 'react'
import { Text, View, type LinearGradientBackground, type ViewRef } from 'nitro-ui-renderer'
import type { InkType } from '../types/InkType'
import type { Tool } from '../types/Tool'
import { Cone } from './Cone'
import type { ToolPicker } from './ToolPicker'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'
import { usePress } from './usePress'

/** Width of an {@linkcode InstrumentButton} in points. */
export const instrumentButtonWidth = 34
/** How far an unselected instrument sits below a selected one, in points. */
const loweredOffset = 16
const barrel = 22
const barrelLength = 96

/** Props of {@linkcode InstrumentButton}. */
export interface InstrumentButtonProps {
  /** The tool the instrument shows: its kind picks the drawing, and an ink tool tints the tip and band. */
  tool: Tool
  /** Raises the instrument. Changes animate with a spring. */
  selected: boolean
  /** Called on tap. Omit to make the instrument inert. */
  onPress?: () => void
  /** Colours of the barrel. Default: the preset for the current colour scheme. */
  theme?: ToolPickerTheme
}

/**
 * A drawn pen, marker, pencil, eraser or lasso, as in {@linkcode ToolPicker}.
 * It is {@linkcode instrumentButtonWidth} points wide and taller than it looks:
 * place it in a container with a fixed height and `overflow: 'hidden'` so the barrel ends at the container's edge.
 */
export function InstrumentButton({
  tool,
  selected,
  onPress,
  theme,
}: InstrumentButtonProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  return (
    <RisingGlyph selected={selected} onPress={onPress}>
      {drawInstrument(tool, resolved)}
    </RisingGlyph>
  )
}

/** Props of {@linkcode RulerButton}. */
export interface RulerButtonProps {
  /** Raises the ruler, as the canvas shows it. Changes animate with a spring. */
  active: boolean
  /** Called on tap. Omit to make the ruler inert. */
  onPress?: () => void
  /** Colours of the ruler. Default: the preset for the current colour scheme. */
  theme?: ToolPickerTheme
}

/**
 * A drawn ruler that rises while the canvas shows its ruler, as in {@linkcode ToolPicker}.
 * It is {@linkcode instrumentButtonWidth} points wide; place it like an {@linkcode InstrumentButton}.
 */
export function RulerButton({ active, onPress, theme }: RulerButtonProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  return (
    <RisingGlyph selected={active} onPress={onPress}>
      <Ruler theme={resolved} />
    </RisingGlyph>
  )
}

/** A tappable glyph that sits lower while not selected and springs up when selected. */
function RisingGlyph({
  selected,
  onPress,
  children,
}: {
  selected: boolean
  onPress: (() => void) | undefined
  children: ReactNode
}): ReactElement {
  const gestures = usePress(onPress)
  const glyph = useRef<ViewRef | null>(null)
  const placed = useRef(false)

  useLayoutEffect(() => {
    const view = glyph.current
    if (view === null) {
      return
    }
    const offset = selected ? 0 : loweredOffset
    if (!placed.current) {
      placed.current = true
      view.setTranslation(0, offset, 0)
      return
    }
    view.animateSpring(0.45, 0.7, () => view.setTranslation(0, offset, 0)).startAnimation()
  }, [selected])

  return (
    <View
      gestureRecognizers={gestures}
      layout={{
        width: instrumentButtonWidth,
        alignSelf: 'stretch',
        alignItems: 'center',
        paddingTop: 6,
      }}
    >
      <View ref={glyph} layout={{ alignItems: 'center' }}>
        {children}
      </View>
    </View>
  )
}

function drawInstrument(tool: Tool, theme: ToolPickerTheme): ReactElement {
  switch (tool.type) {
    case 'ink':
      return drawInk(tool.ink, { color: tool.color, width: tool.width, theme: theme })
    case 'eraser':
      return <Eraser theme={theme} />
    case 'lasso':
      return <Lasso theme={theme} />
  }
}

function drawInk(ink: InkType, props: InkGlyphProps): ReactElement {
  switch (ink) {
    case 'pen':
      return <Pen {...props} />
    case 'marker':
      return <Marker {...props} />
    case 'pencil':
      return <Pencil {...props} />
  }
}

interface InkGlyphProps {
  color: number
  width: number
  theme: ToolPickerTheme
}

function shading(
  theme: ToolPickerTheme,
  start: { x: number; y: number },
  end: { x: number; y: number },
) {
  const fill: LinearGradientBackground = {
    type: 'linear-gradient',
    colors: [theme.barrelShade, theme.barrel, theme.barrel, theme.barrelShade],
    locations: [0, 0.32, 0.6, 1],
    start: start,
    end: end,
  }
  return fill
}

/** Shades a barrel from left to right. */
function barrelFill(theme: ToolPickerTheme): LinearGradientBackground {
  return shading(theme, { x: 0, y: 0.5 }, { x: 1, y: 0.5 })
}

/** Shades a {@linkcode Cone} from left to right: its square is rotated 45°. */
function coneFill(theme: ToolPickerTheme): LinearGradientBackground {
  return shading(theme, { x: 0, y: 1 }, { x: 1, y: 0 })
}

interface BarrelProps {
  theme: ToolPickerTheme
  width?: number
  topRadius?: number
  children?: ReactNode
}

function Barrel({ theme, width = barrel, topRadius = 0, children }: BarrelProps): ReactElement {
  return (
    <View
      layout={{ width: width, height: barrelLength, alignItems: 'center' }}
      style={{
        background: barrelFill(theme),
        cornerRadius: topRadius,
        maskedCorners: ['topLeft', 'topRight'],
      }}
    >
      {children}
    </View>
  )
}

function WidthLabel({ width, theme }: { width: number; theme: ToolPickerTheme }): ReactElement {
  return (
    <Text
      fontSize={8}
      fontWeight="medium"
      color={theme.secondaryForeground}
      layout={{ marginTop: 5 }}
    >
      {String(Math.round(width))}
    </Text>
  )
}

/** A cone in barrel colour with an ink-coloured tip of the same slope. */
function TippedCone({
  height,
  tip,
  color,
  theme,
}: {
  height: number
  tip: number
  color: number
  theme: ToolPickerTheme
}) {
  return (
    <View layout={{ width: barrel, height: height }}>
      <Cone base={barrel} height={height} fill={coneFill(theme)} />
      <View layout={{ position: 'absolute', top: 0, left: (barrel - tip) / 2 }}>
        <Cone base={tip} height={(height * tip) / barrel} fill={color} />
      </View>
    </View>
  )
}

function Pen({ color, width, theme }: InkGlyphProps): ReactElement {
  return (
    <>
      <TippedCone height={30} tip={6} color={color} theme={theme} />
      <Barrel theme={theme}>
        <View
          layout={{ alignSelf: 'stretch', height: 7, marginTop: 6 }}
          style={{ background: color }}
        />
        <WidthLabel width={width} theme={theme} />
      </Barrel>
    </>
  )
}

function Marker({ color, width, theme }: InkGlyphProps): ReactElement {
  return (
    <>
      <View
        layout={{ width: 10, height: 12, marginLeft: 2 }}
        style={{ background: color, cornerRadius: 7, maskedCorners: ['topRight'] }}
      />
      <View
        layout={{ width: 16, height: 10 }}
        style={{
          background: barrelFill(theme),
          cornerRadius: 3,
          maskedCorners: ['topLeft', 'topRight'],
        }}
      />
      <Barrel theme={theme} width={barrel + 2} topRadius={5}>
        <View
          layout={{ alignSelf: 'stretch', height: 9, marginTop: 8 }}
          style={{ background: color }}
        />
        <WidthLabel width={width} theme={theme} />
      </Barrel>
    </>
  )
}

function Pencil({ color, width, theme }: InkGlyphProps): ReactElement {
  return (
    <>
      <TippedCone height={28} tip={5} color={color} theme={theme} />
      <Barrel theme={theme}>
        <View
          layout={{ alignSelf: 'stretch', height: 2, marginTop: 6 }}
          style={{ background: color }}
        />
        <WidthLabel width={width} theme={theme} />
      </Barrel>
    </>
  )
}

function Eraser({ theme }: { theme: ToolPickerTheme }): ReactElement {
  return (
    <View layout={{ alignItems: 'center', marginTop: 14 }}>
      <View
        layout={{ width: barrel, height: 20 }}
        style={{
          background: theme.eraserCap,
          cornerRadius: 8,
          maskedCorners: ['topLeft', 'topRight'],
        }}
      />
      <Barrel theme={theme}>
        <Text fontSize={11} fontWeight="bold" color={theme.eraserMark} layout={{ marginTop: 4 }}>
          ✕
        </Text>
      </Barrel>
    </View>
  )
}

const lassoStripes = [0, 1, 2, 3, 4, 5]

function Lasso({ theme }: { theme: ToolPickerTheme }): ReactElement {
  return (
    <View layout={{ alignItems: 'center', marginTop: 6 }}>
      <Cone base={barrel} height={30} fill={coneFill(theme)}>
        <View layout={{ flex: 1, justifyContent: 'space-evenly' }}>
          {lassoStripes.map((stripe) => (
            <View
              key={stripe}
              layout={{ height: 1 }}
              style={{ background: theme.secondaryForeground, opacity: 0.55 }}
            />
          ))}
        </View>
      </Cone>
      <Barrel theme={theme} />
    </View>
  )
}

const rulerTicks = Array.from({ length: 18 }, (_, index) => index)

/** A flat ruler with ticks down its left edge, longer every other one. */
function Ruler({ theme }: { theme: ToolPickerTheme }): ReactElement {
  return (
    <View
      layout={{ width: barrel + 2, height: barrelLength + 30, marginTop: 6, paddingTop: 6, gap: 5 }}
      style={{
        background: barrelFill(theme),
        cornerRadius: 3,
        maskedCorners: ['topLeft', 'topRight'],
      }}
    >
      {rulerTicks.map((tick) => (
        <View
          key={tick}
          layout={{ width: tick % 2 === 0 ? 9 : 5, height: 1 }}
          style={{ background: theme.secondaryForeground }}
        />
      ))}
    </View>
  )
}
