import {
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from 'react'
import { NitroModules } from 'nitro-core'
import { View, useRootContext, type SharedViewProps } from 'nitro-ui-renderer'
import type { SketchCanvas } from '../SketchCanvas'
import type { Drawing } from '../specs/Drawing.nitro'
import { NativeColorPicker } from '../specs/NativeColorPicker.nitro'
import type { InkType } from '../types/InkType'
import type { Tool } from '../types/Tool'
import { ColorPalette, defaultPaletteColors } from './ColorPalette'
import { ColorPicker, CustomColorButton } from './ColorPicker'
import { EraserModePicker } from './EraserModePicker'
import type { Instrument } from './Instrument'
import { InstrumentButton } from './InstrumentButton'
import { defaultInstrumentWidths, type InstrumentWidths } from './InstrumentWidths'
import { StrokeWidthPicker } from './StrokeWidthPicker'
import { ToolPickerButton } from './ToolPickerButton'
import { defaultToolPickerLabels, type ToolPickerLabels } from './ToolPickerLabels'
import { densityMetrics, type DensityMetrics, type ToolPickerDensity } from './ToolPickerDensity'
import { Surface } from './Surface'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'
import { defaultTools, instrumentOf, remember } from './tools'

const allInstruments: readonly Instrument[] = ['pen', 'marker', 'pencil', 'eraser', 'lasso']
/** Windows narrower than this, in points, default to the `compact` density, as PencilKit does on iPhone. */
const compactWindowWidth = 500
/** Most swatches in one row of the colour card, so it stays as wide as the sliders. */
const cardPaletteColumns = 7
/** Whether the system colour picker is available: on iOS it replaces the colour card's sliders. */
const hasNativeColorPicker = NitroModules.hasHybridClass('nitrouisketch.NativeColorPicker')

/** Props of {@linkcode ToolPicker}. */
export interface ToolPickerProps {
  /** The active tool, usually also passed to {@linkcode SketchCanvas}'s `tool`. */
  tool: Tool
  /** Called with the tool the user picks. Store it and pass it back as `tool`. */
  onToolChange: (tool: Tool) => void
  /** Shows undo and redo buttons for this drawing. Omit to hide them. */
  drawing?: Drawing
  /** Instruments to show, in order. @default ['pen', 'marker', 'pencil', 'eraser', 'lasso'] */
  instruments?: readonly Instrument[]
  /** Swatch colours as `0xRRGGBBAA`, in two rows in the bar, or in the colour card. @default defaultPaletteColors */
  colors?: readonly number[]
  /**
   * Bar size and where the swatches go. `compact` moves the swatches into the colour card so the bar fits a phone.
   * Default: `'compact'` in windows narrower than 500 points, `'comfortable'` otherwise.
   */
  density?: ToolPickerDensity
  /**
   * Shrinks the bar to the active instrument and its colour; tapping the instrument expands it again.
   * Pass it with {@linkcode ToolPickerProps.onCollapsedChange} to control the state; omit it to let the picker
   * keep its own, starting expanded.
   */
  collapsed?: boolean
  /** Called when the user collapses or expands the bar. */
  onCollapsedChange?: (collapsed: boolean) => void
  /** Shows a button at the end of the bar that collapses it. @default true */
  allowCollapse?: boolean
  /** Widths offered in the options card. @default defaultInstrumentWidths */
  widths?: InstrumentWidths
  /** Eraser mode titles. @default defaultToolPickerLabels */
  labels?: ToolPickerLabels
  /** Colours and shape. Default: `toolPickerThemes.light` or `.dark`, following the system colour scheme. */
  theme?: ToolPickerTheme
  /** Extra content at the end of the bar, such as a {@linkcode ToolPickerButton}. */
  accessory?: ReactNode
  /** Layout of the picker: a column holding the options card, when open, above the bar. */
  layout?: SharedViewProps['layout']
}

/**
 * A PencilKit-style tool palette: undo and redo, drawn instruments that rise when selected, colour swatches,
 * and a rainbow button that opens hue, saturation, brightness and opacity sliders for any colour.
 * Tapping the selected pen, marker, pencil or eraser opens a card above the bar with its widths and eraser modes.
 * Each instrument remembers its own colour and width while another one is active.
 * The bar comes in three densities (see {@linkcode ToolPickerDensity}) and collapses to the active instrument.
 *
 * @example
 * ```tsx
 * const [tool, setTool] = useState<Tool>({ type: 'ink', ink: 'pen', color: 0x000000ff, width: 4 })
 * <SketchCanvas tool={tool} drawing={drawing} layout={{ flex: 1 }} />
 * <ToolPicker tool={tool} onToolChange={setTool} drawing={drawing} layout={{ position: 'absolute', bottom: 24, alignSelf: 'center' }} />
 * ```
 */
export function ToolPicker({
  tool,
  onToolChange,
  drawing,
  instruments = allInstruments,
  colors = defaultPaletteColors,
  density,
  collapsed,
  onCollapsedChange,
  allowCollapse = true,
  widths = defaultInstrumentWidths,
  labels = defaultToolPickerLabels,
  theme,
  accessory,
  layout,
}: ToolPickerProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  const viewController = useRootContext()
  const narrowWindow = useNarrowWindow()
  const metrics: DensityMetrics =
    densityMetrics[density ?? (narrowWindow ? 'compact' : 'comfortable')]
  const [ownCollapsed, setOwnCollapsed] = useState(false)
  const isCollapsed = collapsed ?? ownCollapsed
  const active = instrumentOf(tool)
  const [remembered, setRemembered] = useState(() => remember(defaultTools, tool))
  const tools = remember(remembered, tool)
  const [optionsFor, setOptionsFor] = useState<Instrument | 'color' | undefined>(undefined)
  const [lastInk, setLastInk] = useState<InkType>(tool.type === 'ink' ? tool.ink : 'pen')
  const history = useHistory(drawing)
  if (tool.type === 'ink' && tool.ink !== lastInk) {
    setLastInk(tool.ink)
  }

  const switchTo = (next: Tool) => {
    setRemembered(tools)
    setOptionsFor(undefined)
    onToolChange(next)
  }
  const selectInstrument = (instrument: Instrument) => {
    if (instrument !== active) {
      switchTo(tools[instrument])
    } else if (instrument !== 'lasso') {
      setOptionsFor(optionsFor === instrument ? undefined : instrument)
    }
  }
  const selectColor = (color: number) => {
    if (tool.type === 'ink') {
      onToolChange({ ...tool, color: color })
    } else {
      switchTo({ ...tools[lastInk], color: color })
    }
  }
  const presentNativeColorPicker = () => {
    const inkTool = tool.type === 'ink' ? tool : tools[lastInk]
    if (tool.type === 'ink') {
      setOptionsFor(undefined)
    } else {
      switchTo(inkTool)
    }
    NativeColorPicker.present(viewController, inkTool.color, (color) =>
      onToolChange({ ...inkTool, color: color }),
    )
  }
  const toggleColorPicker = () => {
    if (hasNativeColorPicker && swatchesInBar) {
      presentNativeColorPicker()
    } else if (tool.type === 'ink') {
      setOptionsFor(optionsFor === 'color' ? undefined : 'color')
    } else {
      switchTo(tools[lastInk])
      setOptionsFor('color')
    }
  }
  const setCollapsed = (next: boolean) => {
    setOptionsFor(undefined)
    setOwnCollapsed(next)
    onCollapsedChange?.(next)
  }

  const { barHeight, buttonSize, swatchSize } = metrics
  const barRadius = Math.min(resolved.cornerRadius, barHeight / 2)
  const inkColor = tool.type === 'ink' ? tool.color : tools[lastInk].color
  const swatchesInBar = metrics.hasSwatchesInBar && !isCollapsed
  const palette = (
    <ColorPalette
      colors={colors}
      selectedColor={tool.type === 'ink' ? tool.color : undefined}
      onSelectColor={selectColor}
      rows={swatchesInBar ? 2 : Math.ceil(colors.length / cardPaletteColumns)}
      swatchSize={swatchSize}
      theme={resolved}
    />
  )
  let colorCard: ReactElement | undefined
  if (tool.type !== 'ink') {
    colorCard = undefined
  } else if (hasNativeColorPicker) {
    colorCard = (
      <View layout={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {palette}
        <CustomColorButton
          customColor={undefined}
          onPress={presentNativeColorPicker}
          size={swatchSize}
          theme={resolved}
        />
      </View>
    )
  } else {
    colorCard = (
      <>
        {swatchesInBar ? null : palette}
        <ColorPicker
          color={tool.color}
          onSelectColor={(color) => onToolChange({ ...tool, color: color })}
          theme={resolved}
        />
      </>
    )
  }
  const options =
    optionsFor === 'color' || optionsFor === active
      ? renderOptions(optionsFor, tool, colorCard, widths, labels, resolved, onToolChange)
      : undefined
  const colorButton = (
    <CustomColorButton
      customColor={swatchesInBar && colors.includes(inkColor) ? undefined : inkColor}
      onPress={toggleColorPicker}
      size={swatchSize}
      theme={resolved}
    />
  )

  return (
    <View layout={{ alignItems: 'center', gap: 10, ...layout }}>
      {options === undefined ? null : (
        <Surface
          theme={resolved}
          cornerRadius={22}
          layout={{ alignItems: 'center', gap: 10, padding: 10 }}
        >
          {options}
        </Surface>
      )}
      <Surface
        theme={resolved}
        cornerRadius={barRadius}
        layout={{
          flexDirection: 'row',
          alignItems: 'center',
          height: barHeight,
          paddingHorizontal: metrics.paddingHorizontal,
          gap: metrics.gap,
        }}
      >
        {isCollapsed ? (
          <>
            <View layout={{ alignSelf: 'stretch', overflow: 'hidden' }}>
              <InstrumentButton
                tool={tool}
                selected={true}
                onPress={() => setCollapsed(false)}
                theme={resolved}
              />
            </View>
            {colorButton}
            <ToolPickerButton
              size={buttonSize}
              onPress={() => setCollapsed(false)}
              theme={resolved}
            >
              ›
            </ToolPickerButton>
          </>
        ) : (
          <>
            {drawing === undefined ? null : (
              <View layout={{ gap: (barHeight - 2 * buttonSize) / 4 }}>
                <ToolPickerButton
                  size={buttonSize}
                  disabled={!history.canUndo}
                  onPress={() => drawing.undo()}
                  theme={resolved}
                >
                  ↶
                </ToolPickerButton>
                <ToolPickerButton
                  size={buttonSize}
                  disabled={!history.canRedo}
                  onPress={() => drawing.redo()}
                  theme={resolved}
                >
                  ↷
                </ToolPickerButton>
              </View>
            )}
            <View layout={{ flexDirection: 'row', alignSelf: 'stretch', overflow: 'hidden' }}>
              {instruments.map((instrument) => (
                <InstrumentButton
                  key={instrument}
                  tool={tools[instrument]}
                  selected={instrument === active}
                  onPress={() => selectInstrument(instrument)}
                  theme={resolved}
                />
              ))}
            </View>
            {swatchesInBar ? palette : null}
            {colorButton}
            {accessory}
            {allowCollapse ? (
              <ToolPickerButton
                size={buttonSize}
                onPress={() => setCollapsed(true)}
                theme={resolved}
              >
                ‹
              </ToolPickerButton>
            ) : null}
          </>
        )}
      </Surface>
    </View>
  )
}

/**
 * The options card content for `options` with `tool` active, or undefined when there is none.
 * `colorCard` is the colour card's content.
 */
function renderOptions(
  options: Instrument | 'color',
  tool: Tool,
  colorCard: ReactElement | undefined,
  widths: InstrumentWidths,
  labels: ToolPickerLabels,
  theme: ToolPickerTheme,
  onToolChange: (tool: Tool) => void,
): ReactElement | undefined {
  if (options === 'color') {
    return colorCard
  }
  switch (tool.type) {
    case 'ink':
      return (
        <StrokeWidthPicker
          widths={widths[tool.ink]}
          selectedWidth={tool.width}
          color={tool.color}
          onSelectWidth={(width) => onToolChange({ ...tool, width: width })}
          theme={theme}
        />
      )
    case 'eraser':
      return (
        <>
          <EraserModePicker
            mode={tool.mode}
            onSelectMode={(mode) => onToolChange({ ...tool, mode: mode })}
            labels={labels}
            theme={theme}
          />
          {tool.mode === 'pixel' ? (
            <StrokeWidthPicker
              widths={widths.eraser}
              selectedWidth={tool.width}
              color={theme.foreground}
              onSelectWidth={(width) => onToolChange({ ...tool, width: width })}
              theme={theme}
            />
          ) : null}
        </>
      )
    case 'lasso':
      return undefined
  }
}

/** Whether the window hosting this root is narrower than {@linkcode compactWindowWidth}; follows resizes. */
function useNarrowWindow(): boolean {
  const viewController = useRootContext()
  const store = useMemo(
    () => ({
      getSnapshot: () => viewController.view.getFrame().width < compactWindowWidth,
      subscribe: (onChange: () => void) => viewController.addOnSizeChangedListener(onChange).remove,
    }),
    [viewController],
  )
  return useSyncExternalStore(store.subscribe, store.getSnapshot)
}

interface History {
  canUndo: boolean
  canRedo: boolean
}

function useHistory(drawing: Drawing | undefined): History {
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
