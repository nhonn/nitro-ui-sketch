import {
  Fragment,
  useImperativeHandle,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { NitroModules } from 'nitro-core'
import {
  ScrollView,
  ScrollViewContent,
  View,
  useRootContext,
  type SharedViewProps,
} from 'nitro-ui-renderer'
import type { SketchCanvas } from '../SketchCanvas'
import type { Drawing } from '../specs/Drawing.nitro'
import { NativeColorPicker } from '../specs/NativeColorPicker.nitro'
import type { InkType } from '../types/InkType'
import type { Tool } from '../types/Tool'
import { ColorPalette, defaultPaletteColors } from './ColorPalette'
import { ColorPicker, CustomColorButton } from './ColorPicker'
import { EraserModePicker } from './EraserModePicker'
import type { Instrument } from './Instrument'
import { InstrumentButton, RulerButton } from './InstrumentButton'
import { HistoryIcon } from './HistoryIcon'
import { defaultInstrumentWidths, type InstrumentWidths } from './InstrumentWidths'
import { horizontal, Slider } from './Slider'
import { StrokeWidthPicker, strokeWidthPickerLength } from './StrokeWidthPicker'
import { ToolPickerButton } from './ToolPickerButton'
import { defaultToolPickerLabels, type ToolPickerLabels } from './ToolPickerLabels'
import { densityMetrics, type DensityMetrics, type ToolPickerDensity } from './ToolPickerDensity'
import { Surface } from './Surface'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'
import { defaultToolPickerItems, isInstrument, type ToolPickerItem } from './ToolPickerItem'
import { useHistory } from './UndoRedoControls'
import { defaultTools, instrumentOf, remember } from './tools'

/** Windows narrower than this, in points, default to the `compact` density, as PencilKit does on iPhone. */
const compactWindowWidth = 500
/** Most swatches in one row of the colour card, so it stays as wide as the sliders. */
const cardPaletteColumns = 7
/** Whether the system colour picker is available: on iOS it replaces the colour card's sliders. */
const hasNativeColorPicker = NitroModules.hasHybridClass('nitrouisketch.NativeColorPicker')

/** Imperative handle of {@linkcode ToolPicker}, received through its `ref`. */
export interface ToolPickerHandle {
  /** Closes the options card (widths, eraser modes or colours) when it is open. */
  dismissOptions(): void
}

/** Props of {@linkcode ToolPicker}. */
export interface ToolPickerProps {
  /** Receives a handle to close the options card, e.g. from {@linkcode SketchCanvas}'s `onTouchDown`. */
  ref?: Ref<ToolPickerHandle>
  /** The active tool, usually also passed to {@linkcode SketchCanvas}'s `tool`. */
  tool: Tool
  /** Called with the tool the user picks. Store it and pass it back as `tool`. */
  onToolChange: (tool: Tool) => void
  /**
   * Controls to show, in bar order; leave one out to hide it. Each is its own control in the row.
   * Without `colorPicker`, the swatches stay in the bar at every density.
   * @default defaultToolPickerItems
   */
  items?: readonly ToolPickerItem[]
  /** The drawing the `undo` and `redo` items act on. Without it they are hidden. */
  drawing?: Drawing
  /** Whether the canvas shows its ruler, usually also passed to {@linkcode SketchCanvas}'s `rulerActive`. */
  rulerActive?: boolean
  /** Called with the new value when the `ruler` item is tapped. Without it the `ruler` item is hidden. */
  onRulerActiveChange?: (rulerActive: boolean) => void
  /** Swatch colours as `0xRRGGBBAA`, in two rows in the bar, or in the colour card. @default defaultPaletteColors */
  colors?: readonly number[]
  /**
   * Bar size and where the swatches go. `compact` moves the swatches into the colour card so the bar fits a phone.
   * Default: `'compact'` in windows narrower than 500 points, `'comfortable'` otherwise.
   */
  density?: ToolPickerDensity
  /** Widths offered in the options card. @default defaultInstrumentWidths */
  widths?: InstrumentWidths
  /** Eraser mode titles. @default defaultToolPickerLabels */
  labels?: ToolPickerLabels
  /** Colours and shape. Default: `toolPickerThemes.light` or `.dark`, following the system colour scheme. */
  theme?: ToolPickerTheme
  /** Extra content at the end of the bar, such as a {@linkcode ToolPickerButton}. Scrolls with the controls. */
  accessory?: ReactNode
  /**
   * Layout of the picker: a column holding the options card, when open, above the bar.
   * When the bar's controls are wider than the picker, the bar scrolls horizontally.
   */
  layout?: SharedViewProps['layout']
}

/**
 * A PencilKit-style tool palette: undo and redo, drawn instruments that rise when selected, a ruler toggle,
 * colour swatches, and a rainbow button that opens hue, saturation, brightness and opacity sliders for any colour.
 * Tapping the selected ink instrument or eraser opens a card above the bar with its widths and eraser modes.
 * Each instrument remembers its own colour and width while another one is active.
 * The bar comes in three densities (see {@linkcode ToolPickerDensity}) and shows only the
 * {@linkcode ToolPickerProps.items} you pass, each as its own control.
 *
 * @example
 * ```tsx
 * const [tool, setTool] = useState<Tool>({ type: 'ink', ink: 'pen', color: 0x000000ff, width: 4 })
 * <SketchCanvas tool={tool} drawing={drawing} layout={{ flex: 1 }} />
 * <ToolPicker
 *   tool={tool}
 *   onToolChange={setTool}
 *   drawing={drawing}
 *   items={['undo', 'redo', 'pen', 'eraser', 'swatches']}
 *   layout={{ position: 'absolute', bottom: 24, alignSelf: 'center' }}
 * />
 * ```
 */
export function ToolPicker({
  ref,
  tool,
  onToolChange,
  items = defaultToolPickerItems,
  drawing,
  rulerActive = false,
  onRulerActiveChange,
  colors = defaultPaletteColors,
  density,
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
  const active = instrumentOf(tool)
  const [remembered, setRemembered] = useState(() => remember(defaultTools, tool))
  const tools = remember(remembered, tool)
  const [optionsFor, setOptionsFor] = useState<Instrument | 'color' | undefined>(undefined)
  useImperativeHandle(ref, () => ({ dismissOptions: () => setOptionsFor(undefined) }), [])
  const [lastInk, setLastInk] = useState<InkType>(tool.type === 'ink' ? tool.ink : 'pen')
  if (tool.type === 'ink' && tool.ink !== lastInk) {
    setLastInk(tool.ink)
  }
  const history = useHistory(drawing)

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
    if (hasNativeColorPicker && (swatchesInBar || !hasSwatches)) {
      presentNativeColorPicker()
    } else if (tool.type === 'ink') {
      setOptionsFor(optionsFor === 'color' ? undefined : 'color')
    } else {
      switchTo(tools[lastInk])
      setOptionsFor('color')
    }
  }
  const { barHeight, buttonSize, swatchSize } = metrics
  const barRadius = Math.min(resolved.cornerRadius, barHeight / 2)
  const inkColor = tool.type === 'ink' ? tool.color : tools[lastInk].color
  const hasSwatches = items.includes('swatches')
  const hasColorButton = items.includes('colorPicker')
  const swatchesInBar = hasSwatches && (metrics.hasSwatchesInBar || !hasColorButton)
  const cardPalette = hasSwatches && !swatchesInBar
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
        {cardPalette ? palette : null}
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
        {cardPalette ? palette : null}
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
        layout={{ flexDirection: 'row', height: barHeight, maxWidth: '100%' }}
      >
        <ScrollView
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          layout={{ flex: undefined, flexShrink: 1, flexDirection: 'row' }}
          style={{ cornerRadius: barRadius }}
        >
          <ScrollViewContent
            layout={{
              // The default layout engine shrinks flex items to fit; the scrolled row must keep its full width.
              flexShrink: 0,
              flexDirection: 'row',
              height: barHeight - 2 * resolved.borderWidth,
              alignItems: 'center',
              paddingHorizontal: metrics.paddingHorizontal,
              gap: metrics.gap,
            }}
          >
            {items.map((item) => {
              if (isInstrument(item)) {
                return (
                  <View key={item} layout={{ alignSelf: 'stretch', overflow: 'hidden' }}>
                    <InstrumentButton
                      tool={tools[item]}
                      selected={item === active}
                      onPress={() => selectInstrument(item)}
                      theme={resolved}
                    />
                  </View>
                )
              }
              if (item === 'ruler') {
                if (onRulerActiveChange === undefined) {
                  return null
                }
                return (
                  <View key={item} layout={{ alignSelf: 'stretch', overflow: 'hidden' }}>
                    <RulerButton
                      active={rulerActive}
                      onPress={() => onRulerActiveChange(!rulerActive)}
                      theme={resolved}
                    />
                  </View>
                )
              }
              if (item === 'undo' || item === 'redo') {
                if (drawing === undefined) {
                  return null
                }
                return item === 'undo' ? (
                  <ToolPickerButton
                    key={item}
                    size={buttonSize}
                    disabled={!history.canUndo}
                    onPress={() => drawing.undo()}
                    theme={resolved}
                  >
                    <HistoryIcon action="undo" size={buttonSize * 0.6} theme={resolved} />
                  </ToolPickerButton>
                ) : (
                  <ToolPickerButton
                    key={item}
                    size={buttonSize}
                    disabled={!history.canRedo}
                    onPress={() => drawing.redo()}
                    theme={resolved}
                  >
                    <HistoryIcon action="redo" size={buttonSize * 0.6} theme={resolved} />
                  </ToolPickerButton>
                )
              }
              if (item === 'swatches') {
                return swatchesInBar ? <Fragment key={item}>{palette}</Fragment> : null
              }
              return <Fragment key={item}>{colorButton}</Fragment>
            })}
            {accessory}
          </ScrollViewContent>
        </ScrollView>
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
    case 'ink': {
      const opaque = (tool.color | 0xff) >>> 0
      return (
        <>
          <StrokeWidthPicker
            widths={widths[tool.ink]}
            selectedWidth={tool.width}
            onSelectWidth={(width) => onToolChange({ ...tool, width: width })}
            theme={theme}
          />
          <View
            layout={{ alignSelf: 'stretch', height: 0.5, marginHorizontal: -10 }}
            style={{ background: theme.separator }}
          />
          <Slider
            value={(tool.color & 0xff) / 255}
            onChange={(opacity) =>
              onToolChange({ ...tool, color: opaque - 0xff + Math.round(opacity * 255) })
            }
            track={horizontal([opaque - 0xff, opaque])}
            checkerboard={true}
            thumbColor={0xffffffff}
            length={strokeWidthPickerLength(widths[tool.ink].length)}
            theme={theme}
          />
        </>
      )
    }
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
