import type { ToolPicker } from './ToolPicker'

/**
 * How much room a {@linkcode ToolPicker} bar takes.
 * - `compact`: a short, tight bar for phones; the colour swatches move into the colour card.
 * - `comfortable`: the swatches sit in the bar.
 * - `spacious`: a taller bar with larger swatches and buttons, for tablets and desktops.
 */
export type ToolPickerDensity = 'compact' | 'comfortable' | 'spacious'

/** Sizes of a {@linkcode ToolPicker} bar for one {@linkcode ToolPickerDensity}, in points. */
export interface DensityMetrics {
  barHeight: number
  paddingHorizontal: number
  gap: number
  swatchSize: number
  buttonSize: number
  /** Whether the swatches sit in the bar rather than in the colour card. */
  hasSwatchesInBar: boolean
}

export const densityMetrics = {
  compact: {
    barHeight: 64,
    paddingHorizontal: 10,
    gap: 8,
    swatchSize: 26,
    buttonSize: 28,
    hasSwatchesInBar: false,
  },
  comfortable: {
    barHeight: 80,
    paddingHorizontal: 14,
    gap: 12,
    swatchSize: 30,
    buttonSize: 32,
    hasSwatchesInBar: true,
  },
  spacious: {
    barHeight: 96,
    paddingHorizontal: 18,
    gap: 16,
    swatchSize: 34,
    buttonSize: 36,
    hasSwatchesInBar: true,
  },
} as const satisfies Record<ToolPickerDensity, DensityMetrics>
