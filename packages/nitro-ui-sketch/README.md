# nitro-ui-sketch

PencilKit-style ink canvas for [NitroUI](https://nitro-ui.com) apps on iOS and Android: pressure- and tilt-sensitive pen, marker and pencil inks, stroke and pixel erasers, lasso selection, zoom, undo, and PNG/JPEG/SVG/PDF export. One C++ ink engine renders with [tgfx](https://github.com/Tencent/tgfx) (Metal on iOS, OpenGL ES on Android); touches never cross into JavaScript.

## Install

```sh
bun add nitro-ui-sketch
bun run nitro-ui prepare
```

The NitroUI CLI finds the package through its `nitro.json`, generates its bindings with the app's Nitrogen, links its Swift package into the iOS build and its C++ and Kotlin sources into the Android runtime library. The prebuilt tgfx libraries ship inside the package (`vendor/tgfx`).

The package depends on `nitro-core` `1.0.0-alpha.nightly.138.g43e09c161101` exactly. The NitroUI CLI requires every module to resolve the same `nitro-core` as the SDK, so an app whose NitroUI release pins another nightly (NitroUI 0.3.0 pins `.137`) must override both packages in its `package.json`:

```json
"overrides": {
  "nitro-core": "1.0.0-alpha.nightly.138.g43e09c161101",
  "nitrogen": "1.0.0-alpha.nightly.138.g43e09c161101"
}
```

## Usage

```tsx
import { useRef, useState } from 'react'
import { Drawing, SketchCanvas, type CanvasController } from 'nitro-ui-sketch'

export function Notes() {
  const [drawing] = useState(() => new Drawing())
  const canvas = useRef<CanvasController>(null)
  return (
    <SketchCanvas
      ref={canvas}
      layout={{ flex: 1 }}
      drawing={drawing}
      tool={{ type: 'ink', ink: 'pen', color: 0x1e88e5ff, width: 4 }}
      maximumZoom={8}
      onDrawingChange={(changed) => console.log(changed.strokeCount)}
    />
  )
}
```

`Drawing` also works without a canvas: build strokes with `addStroke`, then `toData`, `toImage`, `toSvg` or `toPdf`.

Colours are `0xRRGGBBAA` numbers; sizes and positions are content points.

## API

| Symbol             | Description                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<SketchCanvas>`   | The canvas. Props: `tool`, `drawing`, `drawingPolicy` (`'anyInput'` \| `'stylusOnly'`), `minimumZoom`, `maximumZoom` (default 1: no zoom), `contentSize`, `onDrawingChange`, `onSelectionChange`, `onViewportChange`, `ref` (a `CanvasController`), plus NitroUI `layout` and `style`.                                                                                            |
| `Tool`             | `{ type: 'ink', ink: 'pen' \| 'marker' \| 'pencil', color, width }`, `{ type: 'eraser', mode: 'stroke' \| 'pixel', width }` or `{ type: 'lasso' }`.                                                                                                                                                                                                                               |
| `Drawing`          | `new Drawing()`, `Drawing.fromData(data)`, `strokeCount`, `bounds`, `canUndo`, `canRedo`, `getStrokes()`, `addStroke(ink, points)`, `removeStroke(stroke)`, `clear()`, `undo()`, `redo()` (100 steps), `copy()`, `toData()`, `toImage({ format, quality, scale, rect?, backgroundColor? })`, `toSvg({ rect?, backgroundColor? })`, `toPdf(...)`, `addOnChangeListener(listener)`. |
| `Stroke`           | Immutable: `id`, `ink`, `bounds`, `pointCount`, `getPoints()`.                                                                                                                                                                                                                                                                                                                    |
| `CanvasController` | `drawing`, `drawingPolicy`, `minimumZoom`, `maximumZoom`, `contentSize`, `viewport`, `setViewport(viewport)`, `getSelection()`, `setSelection(strokes)`, `deleteSelection()`, `duplicateSelection()`, `setSelectionColor(color)`, `selectedStrokeCount`, `addOnSelectionChangeListener`, `addOnViewportChangeListener`. Calls throw once its canvas is unmounted.                 |

With a stylus, a pencil stroke ignores other touches (palm rejection). With `drawingPolicy="stylusOnly"`, one finger pans; otherwise two fingers pan and pinch.

## License

MIT
