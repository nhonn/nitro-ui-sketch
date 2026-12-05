# nitro-ui-sketch

[![CI](https://github.com/nhonn/nitro-ui-sketch/actions/workflows/ci.yml/badge.svg)](https://github.com/nhonn/nitro-ui-sketch/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/nitro-ui-sketch)](https://www.npmjs.com/package/nitro-ui-sketch)

PencilKit-style ink canvas for [NitroUI](https://nitro-ui.com) apps on iOS and Android, built with Nitro 1.0 (`nitro-core` `1.0.0-alpha.nightly.137`) and tgfx.

```sh
bun add nitro-ui-sketch
```

Requires `nitro-ui-renderer` 0.3.0 or later. Docs: [nitro-ui-sketch.otterspark.xyz](https://nitro-ui-sketch.otterspark.xyz). Setup and API: [package README](packages/nitro-ui-sketch/README.md).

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

## License

[MIT](LICENSE)
