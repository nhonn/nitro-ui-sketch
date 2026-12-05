import {
  processColor,
  registerView,
  viewPropsSetters,
  type ColorValue,
  type SharedViewProps,
} from 'nitro-ui-renderer'
import { GlassView } from './specs/GlassView.nitro'
import type { GlassStyle } from './types/GlassStyle'

/** Props of {@linkcode GlassBackground}. */
export type GlassBackgroundProps = Omit<SharedViewProps, 'children'> & {
  /** Glass variant. @default 'regular' */
  glassStyle?: GlassStyle
  /** Tints the glass. Default: untinted. */
  tint?: ColorValue
  /** Fill shown instead of glass before iOS 26 and on Android. Default: none. */
  fallbackColor?: ColorValue
}

declare module 'nitro-ui-renderer' {
  interface ViewDefinitionMap {
    GlassView: { view: GlassView; props: GlassBackgroundProps }
  }
}

/**
 * A Liquid Glass backdrop on iOS 26 and later; elsewhere it fills with `fallbackColor`.
 * It takes no children: place it behind content, e.g. absolutely filling a container, and give it the
 * container's `style.cornerRadius`.
 */
export const GlassBackground = registerView('GlassView', () => new GlassView(), {
  ...viewPropsSetters,
  glassStyle: (view, glassStyle) => {
    view.glassStyle = glassStyle ?? 'regular'
  },
  tint: (view, tint) => {
    view.glassTint = tint === undefined ? undefined : processColor(tint)
  },
  fallbackColor: (view, fallbackColor) => {
    view.fallbackColor = fallbackColor === undefined ? undefined : processColor(fallbackColor)
  },
})
