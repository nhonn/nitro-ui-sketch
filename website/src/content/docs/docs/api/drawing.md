---
title: Drawing
description: An ordered list of strokes with undo history, serialization and export.
---

```ts
class Drawing
```

An ordered list of strokes with undo history. Works without a canvas: build strokes, serialize them and export them headless.

:::caution
Mutate a drawing on the JavaScript thread only.
:::

## Overview

| Member                                        | Kind        |
| --------------------------------------------- | ----------- |
| [`constructor`](#constructor)                 | Constructor |
| [`fromData`](#fromdata)                       | Static      |
| [`strokeCount`](#strokecount)                 | Read-only   |
| [`bounds`](#bounds)                           | Read-only   |
| [`canUndo`, `canRedo`](#canundo-canredo)      | Read-only   |
| [`getStrokes`](#getstrokes)                   | Method      |
| [`addStroke`](#addstroke)                     | Method      |
| [`removeStroke`](#removestroke)               | Method      |
| [`clear`](#clear)                             | Method      |
| [`undo`](#undo)                               | Method      |
| [`redo`](#redo)                               | Method      |
| [`copy`](#copy)                               | Method      |
| [`toData`](#todata)                           | Method      |
| [`toImage`](#toimage)                         | Async       |
| [`toSvg`](#tosvg)                             | Async       |
| [`toPdf`](#topdf)                             | Async       |
| [`addOnChangeListener`](#addonchangelistener) | Listener    |

## constructor

```ts
new Drawing()
```

Creates an empty drawing.

## fromData

```ts
static fromData(data: ArrayBuffer): Drawing
```

Restores a drawing from [`toData`](#todata) output. Throws on invalid, truncated or unsupported data.

## strokeCount

```ts
readonly strokeCount: number
```

Number of strokes.

## bounds

```ts
readonly bounds: Rect
```

Union of all stroke bounds; a zero rect when the drawing is empty.

## canUndo, canRedo

```ts
readonly canUndo: boolean
readonly canRedo: boolean
```

Whether [`undo`](#undo) or [`redo`](#redo) would change the drawing.

## getStrokes

```ts
getStrokes(): Stroke[]
```

The strokes, from back to front.

## addStroke

```ts
addStroke(ink: Ink, points: StrokePoint[]): Stroke
```

Appends a stroke and returns it. Throws when `points` is empty or holds non-finite values.

## removeStroke

```ts
removeStroke(stroke: Stroke): boolean
```

Removes a stroke. Returns `false` if it is not in this drawing.

## clear

```ts
clear(): void
```

Removes every stroke as one undo step.

## undo

```ts
undo(): boolean
```

Reverts the last change. Returns `false` when there is nothing to undo. Keeps 100 steps.

## redo

```ts
redo(): boolean
```

Reapplies the last undone change. Returns `false` when there is nothing to redo.

## copy

```ts
copy(): Drawing
```

Returns a drawing with the same strokes, an empty history and no listeners.

## toData

```ts
toData(): ArrayBuffer
```

Serializes the strokes into a compact binary format. Stroke `id`s are not saved.

## toImage

```ts
toImage(options: ImageExportOptions): Promise<ArrayBuffer>
```

Renders the strokes to PNG or JPEG bytes off the JavaScript thread. See [`ImageExportOptions`](/docs/api/types#imageexportoptions).

## toSvg

```ts
toSvg(options: VectorExportOptions): Promise<string>
```

Renders the strokes to an SVG document off the JavaScript thread. See [`VectorExportOptions`](/docs/api/types#vectorexportoptions).

## toPdf

```ts
toPdf(options: VectorExportOptions): Promise<ArrayBuffer>
```

Renders the strokes to a one-page PDF off the JavaScript thread.

## addOnChangeListener

```ts
addOnChangeListener(listener: () => void): ListenerSubscription
```

Called after each change, including undo and redo. Returns a [`ListenerSubscription`](/docs/api/types#listenersubscription).

```tsx
useLayoutEffect(() => {
  const subscription = drawing.addOnChangeListener(() => setCount(drawing.strokeCount))
  return () => subscription.remove()
}, [drawing])
```
