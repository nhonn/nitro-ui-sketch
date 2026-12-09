---
title: SketchCanvas
description: The native ink canvas component and its props.
---

```ts
function SketchCanvas(props: SketchCanvasProps): ReactElement
```

A low-latency ink canvas with pens, erasers, lasso selection, zoom and undo. Touch input never reaches JavaScript; observe results through the callbacks or the [`CanvasController`](/docs/api/canvas-controller) received through `ref`.

```tsx
<SketchCanvas
  ref={canvas}
  layout={{ flex: 1 }}
  drawing={drawing}
  tool={{ type: 'ink', ink: 'pen', color: 0x1e88e5ff, width: 4 }}
  maximumZoom={8}
  onDrawingChange={(changed) => console.log(changed.strokeCount)}
/>
```

## Props

| Prop                                | Type                                             | Default                  | Description                                                                                              |
| ----------------------------------- | ------------------------------------------------ | ------------------------ | -------------------------------------------------------------------------------------------------------- |
| [`tool`](#tool)                     | [`Tool`](/docs/api/types#tool)                   | Black 4 pt pen           | The active tool.                                                                                         |
| [`drawing`](#drawing)               | [`Drawing`](/docs/api/drawing)                   | The canvas's own drawing | The drawing to show and edit.                                                                            |
| `drawingPolicy`                     | [`DrawingPolicy`](/docs/api/types#drawingpolicy) | `'anyInput'`             | Which touches draw.                                                                                      |
| `minimumZoom`                       | `number`                                         | `1`                      | Smallest zoom.                                                                                           |
| `maximumZoom`                       | `number`                                         | `1`                      | Largest zoom. 1 disables zooming.                                                                        |
| `contentSize`                       | [`Size`](/docs/api/types#size)                   | The view's own size      | Scrollable content size in points.                                                                       |
| `rulerActive`                       | `boolean`                                        | `false`                  | Shows the [ruler](/docs/guides/ruler).                                                                   |
| `onDrawingChange`                   | `(drawing: Drawing) => void`                     |                          | Called after each change of the shown drawing, including undo and redo.                                  |
| `onSelectionChange`                 | `(selectedStrokeCount: number) => void`          |                          | Called when the number of selected strokes changes.                                                      |
| `onViewportChange`                  | `(viewport: Viewport) => void`                   |                          | Called when the canvas zooms or scrolls.                                                                 |
| `onTouchDown`                       | `() => void`                                     |                          | Called when a finger or stylus first touches the canvas, whether it then draws, pans or moves the ruler. |
| `ref`                               | `Ref<CanvasController>`                          |                          | Receives the canvas's [controller](/docs/api/canvas-controller) once the native view exists.             |
| `layout`, `style`, other view props | NitroUI `SharedViewProps`                        |                          | Everything a NitroUI view takes except `children`.                                                       |

### tool

Changing `tool` switches the canvas's tool. See [Inks and tools](/docs/guides/inks-and-tools).

### drawing

Passing a new `Drawing` swaps the drawing the canvas shows and edits. Setting the prop back to `undefined` keeps the last drawing; it does not reset the canvas.

## Behaviour

- With a stylus, other touches are ignored while it draws (palm rejection).
- With `drawingPolicy="stylusOnly"`, one finger pans; otherwise two fingers pan and pinch.
- See [Input, zoom and pan](/docs/guides/input-and-zoom) for zoom limits and the viewport.
