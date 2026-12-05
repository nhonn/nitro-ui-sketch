# Changelog

All notable changes to `nitro-ui-sketch` are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Until 1.0, minor versions may contain breaking changes.

## [Unreleased]

### Added

- `SketchCanvas`: low-latency ink canvas on iOS and Android with pen, marker and pencil inks (pressure, tilt, coalesced and predicted touches), stroke and pixel erasers, lasso selection (move, delete, duplicate, recolour), zoom and pan, and a drawing policy.
- `Drawing`: strokes with undo/redo, binary serialization, and PNG, JPEG, SVG and PDF export, usable without a canvas.
- `CanvasController` and change, selection and viewport listeners.
- `ToolPicker`: PencilKit-style palette with undo/redo, drawn instruments, colour swatches, and width and eraser-mode options, styled by a `ToolPickerTheme` (`toolPickerThemes`). It sits on Liquid Glass on iOS 26 and later. Its parts `InstrumentButton`, `ColorPalette`, `StrokeWidthPicker`, `EraserModePicker` and `ToolPickerButton` are exported for custom layouts.
- `GlassBackground`: a Liquid Glass backdrop on iOS 26 and later, with a solid fallback colour elsewhere.

[Unreleased]: https://github.com/nhonn/nitro-ui-sketch/commits/main
