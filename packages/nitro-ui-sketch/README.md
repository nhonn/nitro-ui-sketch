# nitro-ui-sketch

PencilKit-style ink canvas for [NitroUI](https://nitro-ui.com) apps on iOS and Android: pressure- and tilt-sensitive pen, monoline, fountain pen, marker, pencil, crayon and watercolor inks, stroke and pixel erasers, lasso selection, a ruler, zoom, undo, and PNG/JPEG/SVG/PDF export. One C++ ink engine renders with [tgfx](https://github.com/Tencent/tgfx) (Metal on iOS, OpenGL ES on Android); touches never cross into JavaScript.

## Install

```sh
bun add nitro-ui-sketch
bun run nitro-ui prepare
```

The NitroUI CLI finds the package through its `nitro.json`, generates its bindings with the app's Nitrogen, links its Swift package into the iOS build and its C++ and Kotlin sources into the Android runtime library. The package ships no generated code: `nitro-ui prepare` writes it to `node_modules/nitro-ui-sketch/nitrogen/generated` and runs again when the package changes. The CLI only looks at the app's own `dependencies`, so list `nitro-ui-sketch` there, not only as a dependency of another package.

The prebuilt tgfx libraries ship inside the package (`vendor/tgfx`), so the install is about 260 MB. Most of that never reaches the app. The iOS simulator slice only goes into simulator builds. Android loads one ABI per device, and an App Bundle delivers only that one. The linker also keeps only the tgfx code the canvas calls. In a debug `arm64-v8a` build of the example, tgfx and the ink engine add about 2 MB of native code.

The package depends on `nitro-core` `1.0.0-alpha.nightly.137.gd4793c40b8b8` exactly, the version NitroUI 0.3.0 pins. The NitroUI CLI requires every module to resolve the same `nitro-core` as the SDK, so an app on a NitroUI release that pins another version must override `nitro-core` and `nitrogen` in its `package.json` to match this one.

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

## Inks

| Ink           | Behaviour                                                                                                |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| `pen`         | Opaque; width follows pressure (or speed with a finger).                                                 |
| `monoline`    | Opaque, constant width; ignores pressure and speed.                                                      |
| `fountainPen` | Opaque, with a 45° broad nib: broad across the nib, a hairline along it; pressure adds weight.           |
| `marker`      | Translucent highlighter of constant width.                                                               |
| `pencil`      | Grainy; widens with stylus tilt.                                                                         |
| `crayon`      | Waxy with paper-grain gaps; widens with stylus tilt.                                                     |
| `watercolor`  | Translucent wash with soft edges and pigment blooms; overlapping strokes darken. Width follows pressure. |

SVG and PDF exports draw pencil, crayon and watercolor strokes flat, without their texture and soft edges.

## Ruler

`rulerActive` shows a ruler over the canvas, as in PencilKit. Ink strokes that start on it or within 24 points of an edge are drawn straight along that edge. Drag it with one finger and turn it with two, in either drawing policy; it rests on multiples of 45° and shows its angle. A stylus on the ruler draws along its nearer edge. The ruler stays in place on screen while the canvas scrolls and zooms, and is never exported.

`ToolPicker` toggles it with its `'ruler'` item when given `onRulerActiveChange`:

```tsx
const [rulerActive, setRulerActive] = useState(false)
<SketchCanvas tool={tool} rulerActive={rulerActive} layout={{ flex: 1 }} />
<ToolPicker tool={tool} onToolChange={setTool} rulerActive={rulerActive} onRulerActiveChange={setRulerActive} />
```

## Tool picker

`ToolPicker` is a PencilKit-style palette: undo and redo, drawn pen, monoline, fountain pen, marker, pencil, crayon, watercolor brush, eraser and lasso that rise when selected, and colour swatches. Tap the selected instrument to choose its width and opacity, or the eraser mode. Tap the rainbow button after the swatches to pick any colour: on iOS it opens the system colour picker (grid, spectrum, sliders, eyedropper and opacity), on Android hue, saturation, brightness and opacity sliders. It shows the current colour when that is not a swatch. Each instrument remembers its own colour and width.

`items` picks what the bar shows, in order, each as its own control in one row: any of `'undo'`, `'redo'`, `'pen'`, `'monoline'`, `'fountainPen'`, `'marker'`, `'pencil'`, `'crayon'`, `'watercolor'`, `'eraser'`, `'lasso'`, `'ruler'`, `'swatches'` and `'colorPicker'` (default `defaultToolPickerItems`, all of them). Undo and redo need `drawing`; the ruler needs `onRulerActiveChange`. Without `'colorPicker'` the swatches stay in the bar at every density. To place undo and redo elsewhere, leave them out and use `UndoRedoControls`, the same buttons on a matching panel.

`density` sizes the bar: `'compact'` (short and tight, swatches move into the colour card so the bar fits a phone), `'comfortable'` or `'spacious'` (taller, larger swatches and buttons). It defaults to `'compact'` in windows narrower than 500 points and `'comfortable'` otherwise.

```tsx
import { useState } from 'react'
import { Drawing, SketchCanvas, ToolPicker, toolPickerThemes, type Tool } from 'nitro-ui-sketch'
import { View } from 'nitro-ui-renderer'

export function Notes() {
  const [drawing] = useState(() => new Drawing())
  const [tool, setTool] = useState<Tool>({ type: 'ink', ink: 'pen', color: 0x000000ff, width: 4 })
  return (
    <View layout={{ flex: 1 }}>
      <SketchCanvas layout={{ flex: 1 }} drawing={drawing} tool={tool} />
      <ToolPicker
        tool={tool}
        onToolChange={setTool}
        drawing={drawing}
        items={['undo', 'redo', 'pen', 'pencil', 'eraser', 'lasso', 'swatches', 'colorPicker']}
        theme={{ ...toolPickerThemes.dark, cornerRadius: 24 }}
        layout={{ position: 'absolute', left: 0, right: 0, bottom: 32 }}
      />
    </View>
  )
}
```

Customize it with `items`, `colors`, `widths` (`InstrumentWidths`), `labels`, `accessory` (extra content such as a `ToolPickerButton`) and `theme`. A `ToolPickerTheme` sets the material, every colour, the hairline, the shadows, the corner radius, and the barrel and eraser colours; spread a preset from `toolPickerThemes` to change a few fields. Without `theme`, the picker follows the system colour scheme.

To close the options card when the canvas is touched, as PencilKit does, pass the picker's handle to the canvas:

```tsx
const picker = useRef<ToolPickerHandle | null>(null)
<SketchCanvas tool={tool} onTouchDown={() => picker.current?.dismissOptions()} layout={{ flex: 1 }} />
<ToolPicker ref={picker} tool={tool} onToolChange={setTool} />
```

On iOS 26 and later the default `light` and `dark` presets draw the bar on Liquid Glass; elsewhere they fall back to the theme's `background`. Set `glass: { style: 'clear', tint: '#007aff33' }` to change the glass, or use `toolPickerThemes.solidLight` / `.solidDark` (or `glass: undefined`) for a solid bar everywhere. `<GlassBackground glassStyle fallbackColor tint style={{ cornerRadius }} />` is exported for your own panels: it takes no children, so place it absolutely behind them.

The parts are exported for custom layouts: `InstrumentButton`, `RulerButton`, `ColorPalette`, `ColorPicker`, `StrokeWidthPicker`, `EraserModePicker` and `ToolPickerButton`, each taking the same `theme`.

## Known issues

- With NitroUI 0.3.0, the `ToolPicker` bar doesn't scroll when its items are wider than the bar. The bar is a row `ScrollView`: the default Starlight layout caps its content at the bar's width on both platforms ([margelo/nitro-ui#1215](https://github.com/margelo/nitro-ui/pull/1215)), and on Android `ScrollView` only scrolls vertically ([margelo/nitro-ui#1011](https://github.com/margelo/nitro-ui/pull/1011)). Until both fixes ship, keep the bar narrower than the screen with `items` or `density="compact"`.

## API

| Symbol               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `<SketchCanvas>`     | The canvas. Props: `tool`, `drawing`, `drawingPolicy` (`'anyInput'` \| `'stylusOnly'`), `minimumZoom`, `maximumZoom` (default 1: no zoom), `contentSize`, `rulerActive` (default `false`), `onDrawingChange`, `onSelectionChange`, `onViewportChange`, `onTouchDown`, `ref` (a `CanvasController`), plus NitroUI `layout` and `style`.                                                                                                                                                           |
| `Tool`               | `{ type: 'ink', ink, color, width }` with `ink` one of `'pen'`, `'monoline'`, `'fountainPen'`, `'marker'`, `'pencil'`, `'crayon'`, `'watercolor'` (see [Inks](#inks)); `{ type: 'eraser', mode: 'stroke' \| 'pixel', width }`; or `{ type: 'lasso' }`.                                                                                                                                                                                                                                           |
| `Drawing`            | `new Drawing()`, `Drawing.fromData(data)`, `strokeCount`, `bounds`, `canUndo`, `canRedo`, `getStrokes()`, `addStroke(ink, points)`, `removeStroke(stroke)`, `clear()`, `undo()`, `redo()` (100 steps), `copy()`, `toData()`, `toImage({ format, quality, scale, rect?, backgroundColor? })`, `toSvg({ rect?, backgroundColor? })`, `toPdf(...)`, `addOnChangeListener(listener)`.                                                                                                                |
| `Stroke`             | Immutable: `id`, `ink`, `bounds`, `pointCount`, `getPoints()`.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `<ToolPicker>`       | Props: `tool`, `onToolChange`, `items` (`ToolPickerItem[]`, default `defaultToolPickerItems`), `drawing` (for undo/redo), `rulerActive` and `onRulerActiveChange` (for the ruler), `colors` (default `defaultPaletteColors`), `density` (`ToolPickerDensity`), `widths` (default `defaultInstrumentWidths`), `labels` (default `defaultToolPickerLabels`), `theme` (`ToolPickerTheme`, presets `toolPickerThemes`), `accessory`, `layout`, `ref` (a `ToolPickerHandle` with `dismissOptions()`). |
| `<UndoRedoControls>` | Props: `drawing`, `direction` (`'row'` \| `'column'`, default `'row'`), `buttonSize` (default 32), `theme`, `layout`. Each button is disabled while there is nothing to undo or redo.                                                                                                                                                                                                                                                                                                            |
| `CanvasController`   | `drawing`, `drawingPolicy`, `minimumZoom`, `maximumZoom`, `contentSize`, `rulerActive`, `viewport`, `setViewport(viewport)`, `getSelection()`, `setSelection(strokes)`, `deleteSelection()`, `duplicateSelection()`, `setSelectionColor(color)`, `selectedStrokeCount`, `addOnSelectionChangeListener`, `addOnViewportChangeListener`, `addOnTouchDownListener`. Calls throw once its canvas is unmounted.                                                                                       |

With a stylus, a pencil stroke ignores other touches (palm rejection). With `drawingPolicy="stylusOnly"`, one finger pans; otherwise two fingers pan and pinch.

## License

MIT
