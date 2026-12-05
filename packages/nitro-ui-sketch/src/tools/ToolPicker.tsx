import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { View, type SharedViewProps } from 'nitro-ui-renderer'
import type { SketchCanvas } from '../SketchCanvas'
import type { Drawing } from '../specs/Drawing.nitro'
import type { InkType } from '../types/InkType'
import type { Tool } from '../types/Tool'
import { ColorPalette, defaultPaletteColors } from './ColorPalette'
import { EraserModePicker } from './EraserModePicker'
import type { Instrument } from './Instrument'
import { InstrumentButton } from './InstrumentButton'
import { defaultInstrumentWidths, type InstrumentWidths } from './InstrumentWidths'
import { StrokeWidthPicker } from './StrokeWidthPicker'
import { ToolPickerButton } from './ToolPickerButton'
import { defaultToolPickerLabels, type ToolPickerLabels } from './ToolPickerLabels'
import { Surface } from './Surface'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'
import { defaultTools, instrumentOf, remember } from './tools'

const allInstruments: readonly Instrument[] = ['pen', 'marker', 'pencil', 'eraser', 'lasso']
const barHeight = 80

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
  /** Swatch colours as `0xRRGGBBAA`, shown in two rows. @default defaultPaletteColors */
  colors?: readonly number[]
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
 * A PencilKit-style tool palette: undo and redo, drawn instruments that rise when selected, and colour swatches.
 * Tapping the selected pen, marker, pencil or eraser opens a card above the bar with its widths and eraser modes.
 * Each instrument remembers its own colour and width while another one is active.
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
  widths = defaultInstrumentWidths,
  labels = defaultToolPickerLabels,
  theme,
  accessory,
  layout,
}: ToolPickerProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  const active = instrumentOf(tool)
  const [remembered, setRemembered] = useState(() => remember(defaultTools, tool))
  const tools = remember(remembered, tool)
  const [optionsFor, setOptionsFor] = useState<Instrument | undefined>(undefined)
  const lastInk = useRef<InkType>(tool.type === 'ink' ? tool.ink : 'pen')
  const history = useHistory(drawing)

  useLayoutEffect(() => {
    if (tool.type === 'ink') {
      lastInk.current = tool.ink
    }
  }, [tool])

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
      switchTo({ ...tools[lastInk.current], color: color })
    }
  }

  const barRadius = Math.min(resolved.cornerRadius, barHeight / 2)
  const options =
    optionsFor === active ? renderOptions(tool, widths, labels, resolved, onToolChange) : undefined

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
          paddingHorizontal: 14,
          gap: 12,
        }}
      >
        {drawing === undefined ? null : (
          <View layout={{ gap: 6 }}>
            <ToolPickerButton
              disabled={!history.canUndo}
              onPress={() => drawing.undo()}
              theme={resolved}
            >
              ↶
            </ToolPickerButton>
            <ToolPickerButton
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
        <ColorPalette
          colors={colors}
          selectedColor={tool.type === 'ink' ? tool.color : undefined}
          onSelectColor={selectColor}
          theme={resolved}
        />
        {accessory}
      </Surface>
    </View>
  )
}

/** The options card content for `tool`, or undefined when it has no options. */
function renderOptions(
  tool: Tool,
  widths: InstrumentWidths,
  labels: ToolPickerLabels,
  theme: ToolPickerTheme,
  onToolChange: (tool: Tool) => void,
): ReactElement | undefined {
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
