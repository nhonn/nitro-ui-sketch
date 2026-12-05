import { describe, expect, fn, it, waitFor } from 'nitro-ui-harness'
import { Drawing, type Ink, type StrokePoint } from 'nitro-ui-sketch'

const pen: Ink = { type: 'pen', color: 0x112233ff, width: 4 }

function line(count: number): StrokePoint[] {
  return Array.from({ length: count }, (_, index) => ({
    x: 10 + index * 7.25,
    y: 20 + index * 3.5,
    timeOffset: index * 0.016,
    size: 4 + index * 0.1,
    force: 0.5,
    azimuth: 0.25,
    altitude: Math.PI / 3,
  }))
}

function header(data: ArrayBuffer, length: number): number[] {
  return Array.from(new Uint8Array(data).slice(0, length))
}

describe('Drawing', () => {
  it('adds, undoes and redoes strokes', () => {
    const drawing = new Drawing()
    const points = line(5)
    const stroke = drawing.addStroke(pen, points)
    expect(drawing.strokeCount).toBe(1)
    expect(stroke.pointCount).toBe(5)
    const bounds = drawing.bounds
    for (const point of points) {
      expect(point.x).toBeGreaterThanOrEqual(bounds.x)
      expect(point.y).toBeGreaterThanOrEqual(bounds.y)
      expect(point.x).toBeLessThanOrEqual(bounds.x + bounds.width)
      expect(point.y).toBeLessThanOrEqual(bounds.y + bounds.height)
    }
    expect(drawing.undo()).toBe(true)
    expect(drawing.strokeCount).toBe(0)
    expect(drawing.canRedo).toBe(true)
    expect(drawing.redo()).toBe(true)
    expect(drawing.strokeCount).toBe(1)
  })

  it('round-trips through toData and fromData', () => {
    const drawing = new Drawing()
    const points = line(6)
    drawing.addStroke(pen, points)
    drawing.addStroke({ type: 'pencil', color: 0xff0000ff, width: 2 }, line(3))
    const restored = Drawing.fromData(drawing.toData())
    expect(restored.strokeCount).toBe(2)
    const [first] = restored.getStrokes()
    if (first === undefined) throw new Error('missing stroke')
    expect(first.ink).toEqual(pen)
    first.getPoints().forEach((point, index) => {
      const original = points[index]
      if (original === undefined) throw new Error('missing point')
      expect(point.x).toBeCloseTo(original.x, 4)
      expect(point.y).toBeCloseTo(original.y, 4)
      expect(point.size).toBeCloseTo(original.size, 4)
      expect(point.altitude).toBeCloseTo(original.altitude, 4)
    })
  })

  it('rejects invalid input', () => {
    expect(() => Drawing.fromData(new ArrayBuffer(4))).toThrow(/not a nitro-ui-sketch drawing/)
    expect(() => new Drawing().addStroke(pen, [])).toThrow(/at least one point/)
  })

  it('notifies change listeners until removed', async () => {
    const drawing = new Drawing()
    const listener = fn(() => undefined)
    const subscription = drawing.addOnChangeListener(listener)
    drawing.addStroke(pen, line(2))
    await waitFor(() => expect(listener).toHaveBeenCalledTimes(1))
    subscription.remove()
    drawing.clear()
    await new Promise((resolve) => setTimeout(() => resolve(undefined), 50))
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('exports PNG, JPEG, SVG and PDF', async () => {
    const drawing = new Drawing()
    drawing.addStroke(pen, line(8))
    const png = await drawing.toImage({ format: 'png', quality: 100, scale: 2 })
    expect(header(png, 4)).toEqual([0x89, 0x50, 0x4e, 0x47])
    const jpeg = await drawing.toImage({ format: 'jpeg', quality: 80, scale: 1 })
    expect(header(jpeg, 2)).toEqual([0xff, 0xd8])
    const svg = await drawing.toSvg({})
    expect(svg).toContain('<svg')
    expect(svg).toContain('<path')
    const pdf = await drawing.toPdf({})
    expect(String.fromCharCode(...header(pdf, 5))).toBe('%PDF-')
  })

  it('rejects exporting an empty drawing without a rect', async () => {
    await expect(new Drawing().toImage({ format: 'png', quality: 100, scale: 1 })).rejects.toThrow(
      /positive size/,
    )
  })
})
