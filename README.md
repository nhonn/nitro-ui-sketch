# nitro-ui-sketch

[![CI](https://github.com/nhonn/nitro-ui-sketch/actions/workflows/ci.yml/badge.svg)](https://github.com/nhonn/nitro-ui-sketch/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/nitro-ui-sketch)](https://www.npmjs.com/package/nitro-ui-sketch)

[![license](https://img.shields.io/npm/l/nitro-ui-sketch)](LICENSE)
[![docs](https://img.shields.io/badge/docs-nitro--ui--sketch.otterspark.xyz-0a0a0a)](https://nitro-ui-sketch.otterspark.xyz)

**nitro-ui-sketch is a PencilKit-style drawing and handwriting canvas for [NitroUI](https://nitro-ui.com) apps, with the same API on iOS and Android.** It gives you pressure- and tilt-sensitive inks for Apple Pencil and Android styluses, stroke and pixel erasers, lasso selection, a ruler, zoom and pan, undo and redo, a themeable tool picker, and PNG, JPEG, SVG and PDF export. A single C++ ink engine renders with [tgfx](https://github.com/Tencent/tgfx) (Metal on iOS, OpenGL ES on Android), and touches never cross into JavaScript. Built with Nitro 1.0 (`nitro-core` `1.0.0-alpha.nightly.137`).

```sh
bun add nitro-ui-sketch
```

```tsx
import { useState } from 'react'
import { Drawing, SketchCanvas } from 'nitro-ui-sketch'

export function Notes() {
  const [drawing] = useState(() => new Drawing())
  return (
    <SketchCanvas
      layout={{ flex: 1 }}
      drawing={drawing}
      tool={{ type: 'ink', ink: 'pen', color: 0x1e88e5ff, width: 4 }}
    />
  )
}
```

Requires `nitro-ui-renderer` 0.6.1 or later. Docs: [nitro-ui-sketch.otterspark.xyz](https://nitro-ui-sketch.otterspark.xyz) ([llms.txt](https://nitro-ui-sketch.otterspark.xyz/llms.txt) for AI assistants). Setup and API: [package README](packages/nitro-ui-sketch/README.md).

## Features

- **Seven inks:** pen, monoline, fountain pen, marker, pencil, crayon and watercolor, with pressure, tilt and speed response.
- **Editing:** stroke and pixel erasers, lasso selection (also from code), a PencilKit-style ruler, undo and redo.
- **Input:** zoom and pan, stylus-only drawing, Apple Pencil and Android stylus support.
- **UI:** a themeable `ToolPicker` with colour picker, and its parts for custom layouts.
- **Data:** read strokes and points, save and load drawings, export PNG, JPEG, SVG and PDF, with or without a mounted canvas.

| Path                                                   | Contents                                                                                                                                                                                                                          |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`packages/nitro-ui-sketch`](packages/nitro-ui-sketch) | The published package: Nitro specs, the shared C++ ink engine (`cpp/`), the iOS Metal view (`objc/`, `ios/`), the Android view (`android/`) and the vendored tgfx binaries. See its [README](packages/nitro-ui-sketch/README.md). |
| [`example`](example)                                   | A NitroUI drawing app with a toolbar, and the native harness tests.                                                                                                                                                               |
| [`website`](website)                                   | The documentation site (Docusaurus), deployed to [nitro-ui-sketch.otterspark.xyz](https://nitro-ui-sketch.otterspark.xyz). Run it with `cd website && bun install && bun run start`.                                              |

## Compared with PencilKit

| Feature                 | nitro-ui-sketch | PencilKit |
| ----------------------- | :-------------: | :-------: |
| iOS                     |       ✅        |    ✅     |
| Android                 |       ✅        |    ❌     |
| macOS / visionOS        |       ❌        |    ✅     |
| Pen                     |       ✅        |    ✅     |
| Monoline                |       ✅        |    ✅     |
| Fountain pen            |       ✅        |    ✅     |
| Marker                  |       ✅        |    ✅     |
| Pencil                  |       ✅        |    ✅     |
| Crayon                  |       ✅        |    ✅     |
| Watercolor              |       ✅        |    ✅     |
| Reed                    |       ❌        |    ✅     |
| Pressure and tilt       |       ✅        |    ✅     |
| Stroke eraser           |       ✅        |    ✅     |
| Pixel eraser            |       ✅        |    ✅     |
| Lasso selection         |       ✅        |    ✅     |
| Selection from code     |       ✅        |    ❌     |
| Ruler                   |       ✅        |    ✅     |
| Zoom and pan            |       ✅        |    ✅     |
| Undo and redo           |       ✅        |    ✅     |
| Stylus-only drawing     |       ✅        |    ✅     |
| Tool picker             |       ✅        |    ✅     |
| Themeable tool picker   |       ✅        |    ❌     |
| Colour picker           |       ✅        |    ✅     |
| Apple Pencil double-tap |       ❌        |    ✅     |
| Apple Pencil squeeze    |       ❌        |    ✅     |
| Stroke and point access |       ✅        |    ✅     |
| Save and load drawings  |       ✅        |    ✅     |
| PNG / JPEG export       |       ✅        |    ✅     |
| SVG export              |       ✅        |    ❌     |
| PDF export              |       ✅        |    ❌     |

## FAQ

**Is there a PencilKit for Android?**
PencilKit is Apple-only. nitro-ui-sketch gives NitroUI apps a PencilKit-style canvas that runs the same ink engine on both iOS and Android.

**Does it support Apple Pencil pressure and tilt?**
Yes. Pen and watercolor widths follow pressure; pencil and crayon widen with tilt. Android styluses report the same inputs. Double-tap and squeeze gestures are not supported yet.

**Can I export a drawing as SVG or PDF?**
Yes. `Drawing` exports PNG, JPEG, SVG and PDF, and works without a mounted canvas, so you can render saved drawings off-screen.

**Does it work with React Native?**
No. It is a [NitroUI](https://nitro-ui.com) module and needs `nitro-ui-renderer` 0.6.1 or later.

## Develop

```sh
bun install          # links the workspace, copies tgfx from nitro-ui-tgfx into vendor/ and prepares the example
bun run specs        # regenerates nitrogen/generated after a spec change
bun run lint
bun run format       # or format:check in CI
bun run typecheck
bun run test         # TypeScript unit tests
bun run test:cpp     # host C++ tests of the ink engine (clang++)
bun run test:ios     # native harness tests in the example app, on a booted simulator
bun run test:android # native harness tests in the example app, on a running emulator or device
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the native tests and pull request checklist, and the [changelog](packages/nitro-ui-sketch/CHANGELOG.md) for releases.

## Run the example

```sh
cd example
bun run nitro-ui prepare
bun run ios --device <simulator-UDID>
bun run android --device <adb-serial>
```

Restore the skills on a fresh clone with `bunx skills install`.

Part of [OtterSpark OSS](https://oss.otterspark.xyz/).

## License

[MIT](LICENSE)
