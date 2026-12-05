import { useColorScheme, type BoxShadow, type ColorValue } from 'nitro-ui-renderer'
import type { GlassBackground } from '../GlassBackground'
import type { GlassStyle } from '../types/GlassStyle'
import type { ToolPicker } from './ToolPicker'

/**
 * Colours and shape of a {@linkcode ToolPicker} and its building blocks.
 * Start from a preset in {@linkcode toolPickerThemes} and override fields with a spread.
 *
 * @example
 * ```tsx
 * <ToolPicker theme={{ ...toolPickerThemes.dark, accent: '#ff9f0a' }} ... />
 * ```
 */
export interface ToolPickerTheme {
  /**
   * Draws the bar and the options card on Liquid Glass (see {@linkcode GlassBackground}) where the platform has it,
   * iOS 26 and later, and on {@linkcode ToolPickerTheme.background} elsewhere. Omit for a solid `background` everywhere.
   */
  glass?: {
    /** Glass variant. */
    style: GlassStyle
    /** Tints the glass. Default: untinted. */
    tint?: ColorValue
  }
  /** Fill of the bar and the options card; with `glass`, only where glass is unavailable. */
  background: ColorValue
  /** Hairline around the bar and the options card. */
  borderColor: ColorValue
  /** Hairline width in points. 0 removes it. */
  borderWidth: number
  /** Shadows of the bar and the options card, front to back. Skipped where the platform has no shadows. */
  shadows: readonly BoxShadow[]
  /** Corner radius of the bar in points, capped at half its height (a capsule). */
  cornerRadius: number
  /** Glyphs and labels. */
  foreground: ColorValue
  /** Width numbers printed on the instruments and other quiet text. */
  secondaryForeground: ColorValue
  /** Selection highlight of the stroke width and eraser mode controls. */
  accent: ColorValue
  /** Fill of round buttons and of the segmented control. */
  controlBackground: ColorValue
  /** Fill of the selected segment. */
  selectedControlBackground: ColorValue
  /** Hairline around colour swatches, so light colours stay visible. */
  separator: ColorValue
  /** Instrument barrel colour. */
  barrel: ColorValue
  /** Barrel edge colour; the barrel is shaded from this colour to {@linkcode ToolPickerTheme.barrel} and back. */
  barrelShade: ColorValue
  /** Rubber cap of the eraser. */
  eraserCap: ColorValue
  /** Mark printed on the eraser. */
  eraserMark: ColorValue
}

const solidLight = {
  background: 0xf7f7f8f2,
  borderColor: 0x0000000f,
  borderWidth: 0.5,
  shadows: [
    { offsetX: 0, offsetY: 8, blurRadius: 24, color: 0x0000001f },
    { offsetX: 0, offsetY: 1, blurRadius: 3, color: 0x00000014 },
  ],
  cornerRadius: 40,
  foreground: 0x3a3a3cff,
  secondaryForeground: 0x8e8e93ff,
  accent: 0x007affff,
  controlBackground: 0x7676801f,
  selectedControlBackground: 0xffffffff,
  separator: 0x0000001f,
  barrel: 0xffffffff,
  barrelShade: 0xdcdce0ff,
  eraserCap: 0xf2a0a8ff,
  eraserMark: 0xe5484dff,
} as const satisfies ToolPickerTheme

const solidDark = {
  background: 0x2c2c2ef2,
  borderColor: 0xffffff1a,
  borderWidth: 0.5,
  shadows: [{ offsetX: 0, offsetY: 8, blurRadius: 24, color: 0x00000066 }],
  cornerRadius: 40,
  foreground: 0xf2f2f7ff,
  secondaryForeground: 0x8e8e93ff,
  accent: 0x0a84ffff,
  controlBackground: 0x7676803d,
  selectedControlBackground: 0x636366ff,
  separator: 0xffffff26,
  barrel: 0xf2f2f7ff,
  barrelShade: 0xaeaeb2ff,
  eraserCap: 0xe8909aff,
  eraserMark: 0xd93d44ff,
} as const satisfies ToolPickerTheme

/**
 * Built-in {@linkcode ToolPickerTheme} presets. {@linkcode ToolPicker} follows the system colour scheme with
 * `light` and `dark` by default; both use glass on iOS 26 and later. `solidLight` and `solidDark` never do.
 */
export const toolPickerThemes = {
  light: { ...solidLight, glass: { style: 'regular' } },
  dark: { ...solidDark, glass: { style: 'regular' } },
  solidLight: solidLight,
  solidDark: solidDark,
} as const satisfies Record<string, ToolPickerTheme>

/** Returns `theme`, or the preset for the current colour scheme when it is undefined. */
export function useToolPickerTheme(theme: ToolPickerTheme | undefined): ToolPickerTheme {
  const scheme = useColorScheme()
  if (theme !== undefined) {
    return theme
  }
  return scheme === 'dark' ? toolPickerThemes.dark : toolPickerThemes.light
}
