import { Android, iOS } from 'nitro-core'
import type { View } from 'nitro-ui-renderer/hybrids'
import type { GlassStyle } from '../types/GlassStyle'

export * from '#nitro/GlassView'

/** Native glass backdrop. Use `GlassBackground` instead of this class. */
@iOS({ language: 'swift', implementation: { className: 'HybridGlassView' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridGlassView' } })
export declare class GlassView extends View {
  public constructor()
  /** Glass variant. */
  glassStyle: GlassStyle
  /** Glass tint as `0xRRGGBBAA`, or undefined for untinted glass. */
  glassTint?: number
  /** Fill as `0xRRGGBBAA` where glass is unavailable, or undefined for none. */
  fallbackColor?: number
}
