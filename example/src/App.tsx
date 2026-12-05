import { useCallback, useRef, useState } from 'react'
import {
  SketchCanvas,
  ToolPicker,
  ToolPickerButton,
  Drawing,
  type CanvasController,
  type DrawingPolicy,
  type Tool,
  type ToolPickerDensity,
  type ToolPickerHandle,
  type Viewport,
} from 'nitro-ui-sketch'
import { Text, View, useSafeAreaInsets } from 'nitro-ui-renderer'

import { Button } from './Button'

const densities = [undefined, 'compact', 'comfortable', 'spacious'] as const

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function App() {
  const insets = useSafeAreaInsets()
  const controller = useRef<CanvasController | null>(null)
  const picker = useRef<ToolPickerHandle | null>(null)
  const saved = useRef<ArrayBuffer | null>(null)
  const [drawing, setDrawing] = useState(() => new Drawing())
  const [tool, setTool] = useState<Tool>({ type: 'ink', ink: 'pen', color: 0x000000ff, width: 4 })
  const [policy, setPolicy] = useState<DrawingPolicy>('anyInput')
  const [density, setDensity] = useState<ToolPickerDensity | undefined>(undefined)
  const [rulerActive, setRulerActive] = useState(false)
  const [strokeCount, setStrokeCount] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [selectedCount, setSelectedCount] = useState(0)
  const [status, setStatus] = useState('Draw with a finger or a stylus.')

  const onDrawingChange = useCallback((changed: Drawing) => setStrokeCount(changed.strokeCount), [])
  const onViewportChange = useCallback((viewport: Viewport) => setZoom(viewport.zoom), [])
  const onTouchDown = useCallback(() => picker.current?.dismissOptions(), [])

  const exportPng = useCallback(() => {
    setStatus('Exporting...')
    drawing.toImage({ format: 'png', quality: 100, scale: 2 }).then(
      (data) => setStatus(`PNG: ${data.byteLength} bytes`),
      (error: unknown) => setStatus(describeError(error)),
    )
  }, [drawing])
  const save = useCallback(() => {
    saved.current = drawing.toData()
    setStatus(`Saved ${drawing.strokeCount} strokes.`)
  }, [drawing])
  const load = useCallback(() => {
    const data = saved.current
    if (data === null) {
      setStatus('Nothing saved yet.')
      return
    }
    const restored = Drawing.fromData(data)
    setDrawing(restored)
    onDrawingChange(restored)
    setStatus(`Loaded ${restored.strokeCount} strokes.`)
  }, [onDrawingChange])

  return (
    <View layout={{ flex: 1 }} style={{ background: 0xffffffff }}>
      <SketchCanvas
        ref={controller}
        layout={{ flex: 1 }}
        style={{ background: 0xffffffff }}
        drawing={drawing}
        tool={tool}
        drawingPolicy={policy}
        rulerActive={rulerActive}
        minimumZoom={0.5}
        maximumZoom={8}
        onDrawingChange={onDrawingChange}
        onSelectionChange={setSelectedCount}
        onViewportChange={onViewportChange}
        onTouchDown={onTouchDown}
      />
      <View layout={{ position: 'absolute', top: insets.top + 8, left: 12, right: 12, gap: 8 }}>
        <Text
          color={0x666666ff}
        >{`${strokeCount} strokes · zoom ${zoom.toFixed(2)}× · ${status}`}</Text>
        <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Button title="Clear" onPress={() => drawing.clear()} />
          <Button
            title={policy === 'anyInput' ? 'Finger draws' : 'Stylus only'}
            onPress={() => setPolicy(policy === 'anyInput' ? 'stylusOnly' : 'anyInput')}
          />
          <Button title="Export PNG" onPress={exportPng} />
          <Button title="Save" onPress={save} />
          <Button title="Load" onPress={load} />
          <Button
            title={`Density: ${density ?? 'auto'}`}
            onPress={() =>
              setDensity(densities[(densities.indexOf(density) + 1) % densities.length])
            }
          />
        </View>
        {selectedCount > 0 ? (
          <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button title="Delete" onPress={() => controller.current?.deleteSelection()} />
            <Button title="Duplicate" onPress={() => controller.current?.duplicateSelection()} />
          </View>
        ) : null}
      </View>
      <ToolPicker
        ref={picker}
        tool={tool}
        onToolChange={setTool}
        drawing={drawing}
        rulerActive={rulerActive}
        onRulerActiveChange={setRulerActive}
        density={density}
        accessory={
          <ToolPickerButton
            onPress={() => controller.current?.setViewport({ zoom: 1, x: 0, y: 0 })}
          >
            1×
          </ToolPickerButton>
        }
        layout={{ position: 'absolute', left: 0, right: 0, bottom: insets.bottom + 16 }}
      />
    </View>
  )
}
