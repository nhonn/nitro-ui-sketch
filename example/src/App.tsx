import { useCallback, useMemo, useRef, useState } from 'react'
import {
  SketchCanvas,
  Drawing,
  type CanvasController,
  type DrawingPolicy,
  type Tool,
  type Viewport,
} from 'nitro-ui-sketch'
import { Text, View, useSafeAreaInsets } from 'nitro-ui-renderer'

import { Button } from './Button'

type ToolChoice = 'pen' | 'marker' | 'pencil' | 'strokeEraser' | 'pixelEraser' | 'lasso'

const tools: { choice: ToolChoice; title: string }[] = [
  { choice: 'pen', title: 'Pen' },
  { choice: 'marker', title: 'Marker' },
  { choice: 'pencil', title: 'Pencil' },
  { choice: 'strokeEraser', title: 'Eraser' },
  { choice: 'pixelEraser', title: 'Pixel eraser' },
  { choice: 'lasso', title: 'Lasso' },
]
const colors: { color: number; title: string }[] = [
  { color: 0x000000ff, title: 'Black' },
  { color: 0xe53935ff, title: 'Red' },
  { color: 0x1e88e5ff, title: 'Blue' },
  { color: 0x43a047ff, title: 'Green' },
]
const widths = [2, 6, 14]

function toolFor(choice: ToolChoice, color: number, width: number): Tool {
  switch (choice) {
    case 'pen':
    case 'marker':
    case 'pencil':
      return { type: 'ink', ink: choice, color: color, width: width }
    case 'strokeEraser':
      return { type: 'eraser', mode: 'stroke', width: width * 3 }
    case 'pixelEraser':
      return { type: 'eraser', mode: 'pixel', width: width * 3 }
    case 'lasso':
      return { type: 'lasso' }
  }
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function App() {
  const insets = useSafeAreaInsets()
  const controller = useRef<CanvasController | null>(null)
  const saved = useRef<ArrayBuffer | null>(null)
  const [drawing, setDrawing] = useState(() => new Drawing())
  const [choice, setChoice] = useState<ToolChoice>('pen')
  const [color, setColor] = useState(0x000000ff)
  const [width, setWidth] = useState(6)
  const [policy, setPolicy] = useState<DrawingPolicy>('anyInput')
  const [strokeCount, setStrokeCount] = useState(0)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [selectedCount, setSelectedCount] = useState(0)
  const [status, setStatus] = useState('Draw with a finger or a stylus.')

  const tool = useMemo(() => toolFor(choice, color, width), [choice, color, width])

  const onDrawingChange = useCallback((changed: Drawing) => {
    setStrokeCount(changed.strokeCount)
    setCanUndo(changed.canUndo)
    setCanRedo(changed.canRedo)
  }, [])
  const onViewportChange = useCallback((viewport: Viewport) => setZoom(viewport.zoom), [])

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
    <View layout={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <SketchCanvas
        ref={controller}
        layout={{ flex: 1 }}
        style={{ background: 0xffffffff }}
        drawing={drawing}
        tool={tool}
        drawingPolicy={policy}
        minimumZoom={0.5}
        maximumZoom={8}
        onDrawingChange={onDrawingChange}
        onSelectionChange={setSelectedCount}
        onViewportChange={onViewportChange}
      />
      <View layout={{ padding: 12, gap: 8 }}>
        <Text color={0x666666ff}>
          {`${strokeCount} strokes · zoom ${zoom.toFixed(2)}× · undo ${canUndo ? 'yes' : 'no'} · redo ${canRedo ? 'yes' : 'no'}`}
        </Text>
        <Text color={0x666666ff}>{status}</Text>
        <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {tools.map((entry) => (
            <Button
              key={entry.choice}
              title={entry.title}
              selected={choice === entry.choice}
              onPress={() => setChoice(entry.choice)}
            />
          ))}
        </View>
        <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {colors.map((entry) => (
            <Button
              key={entry.title}
              title={entry.title}
              selected={color === entry.color}
              onPress={() => setColor(entry.color)}
            />
          ))}
          {widths.map((entry) => (
            <Button
              key={entry}
              title={`${entry} pt`}
              selected={width === entry}
              onPress={() => setWidth(entry)}
            />
          ))}
        </View>
        <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Button title="Undo" onPress={() => drawing.undo()} />
          <Button title="Redo" onPress={() => drawing.redo()} />
          <Button title="Clear" onPress={() => drawing.clear()} />
          <Button
            title={policy === 'anyInput' ? 'Finger draws' : 'Stylus only'}
            onPress={() => setPolicy(policy === 'anyInput' ? 'stylusOnly' : 'anyInput')}
          />
          <Button title="Export PNG" onPress={exportPng} />
          <Button title="Save" onPress={save} />
          <Button title="Load" onPress={load} />
        </View>
        {selectedCount > 0 ? (
          <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button title="Delete" onPress={() => controller.current?.deleteSelection()} />
            <Button title="Duplicate" onPress={() => controller.current?.duplicateSelection()} />
            <Button title="Recolour" onPress={() => controller.current?.setSelectionColor(color)} />
          </View>
        ) : null}
      </View>
    </View>
  )
}
