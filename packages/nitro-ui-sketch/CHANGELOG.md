# Changelog

All notable changes to `nitro-ui-sketch` are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Until 1.0, minor versions may contain breaking changes.

## [Unreleased]

### Changed

- The example app now uses NitroUI 0.7.0. The `nitro-ui-renderer` peer range `>=0.6.1` already covers it, and NitroUI 0.7.0 still pins `nitro-core` `1.0.0-alpha.nightly.137.gd4793c40b8b8`, so no API or native changes.

## [0.2.1-beta.1] - 2026-12-18

Prerelease to test publishing from CI. The package code is the same as 0.2.0.

### Added

- Releases publish to npm from CI with provenance; prereleases go to the `next` dist-tag.

### Changed

- The package homepage is now the documentation site, https://nitro-ui-sketch.otterspark.xyz.

## [0.2.0] - 2026-12-17

### Changed

- **Breaking:** requires `nitro-ui-renderer` 0.6.1 or later (was 0.3.0). `nitro-core` stays pinned at `1.0.0-alpha.nightly.137.gd4793c40b8b8`, the version NitroUI 0.6.1 pins.

## [0.1.0] - 2026-12-05

First release.

### Added

- `SketchCanvas`: low-latency ink canvas on iOS and Android with pen, monoline, fountain pen, marker, pencil, crayon and watercolor inks (pressure, tilt, nib direction, coalesced and predicted touches), stroke and pixel erasers, lasso selection (move, delete, duplicate, recolour), zoom and pan, and a drawing policy.
- `Drawing`: strokes with undo/redo, binary serialization, and PNG, JPEG, SVG and PDF export, usable without a canvas.
- `CanvasController` and change, selection and viewport listeners.
- `ToolPicker`: PencilKit-style palette with undo/redo, drawn instruments, colour swatches, a custom colour picker (the system colour picker on iOS; hue, saturation, brightness and opacity sliders on Android), and width, opacity and eraser-mode options, styled by a `ToolPickerTheme` (`toolPickerThemes`). `items` picks which controls the bar shows and in what order. Three densities (`compact`, `comfortable`, `spacious`; compact by default on phones, with the swatches in the colour card). It sits on Liquid Glass on iOS 26 and later. Its parts `InstrumentButton`, `ColorPalette`, `ColorPicker`, `StrokeWidthPicker`, `EraserModePicker`, `ToolPickerButton` and `UndoRedoControls` are exported for custom layouts.
- `GlassBackground`: a Liquid Glass backdrop on iOS 26 and later, with a solid fallback colour elsewhere.
- Ruler, as in PencilKit: `SketchCanvas` `rulerActive` and `CanvasController.rulerActive` show a straightedge that ink strokes follow when started on or near an edge. Drag it with one finger, turn it with two; it rests on multiples of 45° and shows its angle. `ToolPicker` toggles it with its `'ruler'` item (`rulerActive`, `onRulerActiveChange`), drawn by the exported `RulerButton`.
- `SketchCanvas` `onTouchDown` and `CanvasController.addOnTouchDownListener`, called when the canvas is first touched; `ToolPicker`'s `ref` (`ToolPickerHandle.dismissOptions()`) closes its options card, so a canvas touch can dismiss it as in PencilKit.

[Unreleased]: https://github.com/nhonn/nitro-ui-sketch/compare/v0.2.1-beta.1...HEAD
[0.2.1-beta.1]: https://github.com/nhonn/nitro-ui-sketch/compare/v0.2.0...v0.2.1-beta.1
[0.2.0]: https://github.com/nhonn/nitro-ui-sketch/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/nhonn/nitro-ui-sketch/releases/tag/v0.1.0
