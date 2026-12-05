import { createRef, type ReactElement, type RefObject } from 'react'
import { describe, expect, fn, it, render, waitFor } from 'nitro-ui-harness'
import {
  CanvasController,
  Drawing,
  SketchCanvas,
  type Ink,
  type StrokePoint,
} from 'nitro-ui-sketch'

const pen: Ink = { type: 'pen', color: 0x000000ff, width: 4 }

function line(y: number): StrokePoint[] {
  return [0, 1, 2, 3].map((index) => ({
    x: 20 + index * 10,
    y: y,
    timeOffset: index * 0.016,
    size: 4,
    force: 1,
    azimuth: 0,
    altitude: Math.PI / 2,
  }))
}

async function mount(element: (ref: RefObject<CanvasController | null>) => ReactElement) {
  const ref = createRef<CanvasController>()
  await render(element(ref))
  const controller = ref.current
  if (controller === null) throw new Error('the canvas controller was not attached')
  return controller
}

describe('SketchCanvas', () => {
  it('shows the drawing it is given', async () => {
    const drawing = new Drawing()
    const controller = await mount((ref) => (
      <SketchCanvas ref={ref} drawing={drawing} layout={{ flex: 1 }} />
    ))
    expect(controller.drawing.equals(drawing)).toBe(true)
  })

  it('clamps the viewport to the zoom limits', async () => {
    const onViewportChange = fn()
    const controller = await mount((ref) => (
      <SketchCanvas
        ref={ref}
        maximumZoom={4}
        onViewportChange={onViewportChange}
        layout={{ flex: 1 }}
      />
    ))
    controller.setViewport({ zoom: 10, x: 0, y: 0 })
    expect(controller.viewport.zoom).toBe(4)
    await waitFor(() =>
      expect(onViewportChange).toHaveBeenCalledWith(expect.objectContaining({ zoom: 4 })),
    )
  })

  it('selects, duplicates, recolours and deletes strokes with undo', async () => {
    const drawing = new Drawing()
    const first = drawing.addStroke(pen, line(40))
    drawing.addStroke(pen, line(80))
    const onSelectionChange = fn()
    const controller = await mount((ref) => (
      <SketchCanvas
        ref={ref}
        drawing={drawing}
        onSelectionChange={onSelectionChange}
        layout={{ flex: 1 }}
      />
    ))
    controller.setSelection([first])
    expect(controller.selectedStrokeCount).toBe(1)
    await waitFor(() => expect(onSelectionChange).toHaveBeenCalledWith(1))

    controller.duplicateSelection()
    expect(drawing.strokeCount).toBe(3)
    controller.setSelectionColor(0xff0000ff)
    const [selected] = controller.getSelection()
    expect(selected?.ink.color).toBe(0xff0000ff)
    controller.deleteSelection()
    expect(drawing.strokeCount).toBe(2)
    expect(controller.selectedStrokeCount).toBe(0)

    drawing.undo()
    drawing.undo()
    drawing.undo()
    expect(drawing.strokeCount).toBe(2)
    expect(drawing.getStrokes().map((stroke) => stroke.ink.color)).toEqual([0x000000ff, 0x000000ff])
  })

  it('rejects unknown engines', () => {
    expect(() => CanvasController.forEngine(-1)).toThrow(/no canvas engine/)
  })
})
