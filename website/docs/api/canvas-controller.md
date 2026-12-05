---
title: CanvasController
description: Imperative control of one mounted canvas.
---

# CanvasController

```ts
class CanvasController
```

Controls one mounted canvas: its drawing, tool, zoom and selection. Get it through `SketchCanvas`'s `ref`:

```tsx
const canvas = useRef<CanvasController>(null)
<SketchCanvas ref={canvas} layout={{ flex: 1 }} />
```

:::warning
Calls throw once the controller's canvas is unmounted.
:::

## Overview

| Member                                                          | Kind       |
| --------------------------------------------------------------- | ---------- |
| [`drawing`](#drawing)                                           | Property   |
| [`drawingPolicy`](#drawingpolicy)                               | Property   |
| [`minimumZoom`, `maximumZoom`](#minimumzoom-maximumzoom)        | Properties |
| [`contentSize`](#contentsize)                                   | Property   |
| [`rulerActive`](#ruleractive)                                   | Property   |
| [`viewport`](#viewport)                                         | Read-only  |
| [`selectedStrokeCount`](#selectedstrokecount)                   | Read-only  |
| [`setInkingTool`](#setinkingtool)                               | Method     |
| [`setEraserTool`](#seterasertool)                               | Method     |
| [`setLassoTool`](#setlassotool)                                 | Method     |
| [`setViewport`](#setviewport)                                   | Method     |
| [`getSelection`](#getselection)                                 | Method     |
| [`setSelection`](#setselection)                                 | Method     |
| [`deleteSelection`](#deleteselection)                           | Method     |
| [`duplicateSelection`](#duplicateselection)                     | Method     |
| [`setSelectionColor`](#setselectioncolor)                       | Method     |
| [`addOnSelectionChangeListener`](#addonselectionchangelistener) | Listener   |
| [`addOnViewportChangeListener`](#addonviewportchangelistener)   | Listener   |
| [`addOnTouchDownListener`](#addontouchdownlistener)             | Listener   |

The properties mirror `SketchCanvas`'s props. If you also pass the prop, a later change of the prop overwrites the value you set here.

## drawing

```ts
drawing: Drawing
```

The drawing shown and edited by the canvas. Only drawings created by `nitro-ui-sketch` are accepted.

## drawingPolicy

```ts
drawingPolicy: DrawingPolicy
```

Which touches draw. Default `'anyInput'`. See [Drawing policy](../guides/input-and-zoom.md#drawing-policy).

## minimumZoom, maximumZoom

```ts
minimumZoom: number
maximumZoom: number
```

Zoom limits, both default 1; a `maximumZoom` of 1 disables zooming. They must satisfy `0 < minimumZoom <= maximumZoom`.

## contentSize

```ts
contentSize?: Size
```

Scrollable content size in points; `undefined` uses the view's own size. Must be finite and not negative.

## rulerActive

```ts
rulerActive: boolean
```

Shows the ruler, a straightedge over the canvas. Strokes started on it or near an edge follow that edge. Default `false`. See [Ruler](../guides/ruler.md).

## viewport

```ts
readonly viewport: Viewport
```

The visible part of the content.

## selectedStrokeCount

```ts
readonly selectedStrokeCount: number
```

Number of selected strokes.

## setInkingTool

```ts
setInkingTool(ink: Ink): void
```

Draws with `ink`. Throws when `ink.width` is not above zero.

## setEraserTool

```ts
setEraserTool(mode: EraserMode, width: number): void
```

Erases with a circle of diameter `width` content points.

## setLassoTool

```ts
setLassoTool(): void
```

Selects strokes with a lasso.

## setViewport

```ts
setViewport(viewport: Viewport): void
```

Scrolls and zooms. The value is clamped to the zoom limits and the content size. Throws on non-finite values.

## getSelection

```ts
getSelection(): Stroke[]
```

The selected strokes, back to front.

## setSelection

```ts
setSelection(strokes: Stroke[]): void
```

Selects strokes of the canvas's drawing; others are ignored.

## deleteSelection

```ts
deleteSelection(): void
```

Removes the selected strokes as one undo step.

## duplicateSelection

```ts
duplicateSelection(): void
```

Copies the selection, offset by 16 points, and selects the copies.

## setSelectionColor

```ts
setSelectionColor(color: number): void
```

Recolours the selection (`0xRRGGBBAA`) as one undo step.

## addOnSelectionChangeListener

```ts
addOnSelectionChangeListener(listener: (selectedStrokeCount: number) => void): ListenerSubscription
```

Called when the number of selected strokes changes. `SketchCanvas`'s `onSelectionChange` uses it.

## addOnViewportChangeListener

```ts
addOnViewportChangeListener(listener: (viewport: Viewport) => void): ListenerSubscription
```

Called when the viewport changes. `SketchCanvas`'s `onViewportChange` uses it.

## addOnTouchDownListener

```ts
addOnTouchDownListener(listener: () => void): ListenerSubscription
```

Called when a finger or stylus first touches the canvas, whether it then draws, pans or moves the ruler. `SketchCanvas`'s `onTouchDown` uses it.

Each listener method returns a [`ListenerSubscription`](types.md#listenersubscription); call `remove()` to stop listening.
