import type { ReactElement, ReactNode } from 'react'
import { Application, View, type SharedViewProps } from 'nitro-ui-renderer'
import { GlassBackground } from '../GlassBackground'
import type { ToolPickerTheme } from './ToolPickerTheme'

interface SurfaceProps {
  theme: ToolPickerTheme
  cornerRadius: number
  layout: SharedViewProps['layout']
  children: ReactNode
}

/** A rounded panel on the theme's glass or solid background, with its hairline and shadows. */
export function Surface({ theme, cornerRadius, layout, children }: SurfaceProps): ReactElement {
  const glass = theme.glass
  return (
    <View
      layout={{ borderWidth: theme.borderWidth, ...layout }}
      style={{
        background: glass === undefined ? theme.background : undefined,
        borderColor: theme.borderColor,
        boxShadow: Application.supportsShadows ? theme.shadows : [],
        cornerRadius: cornerRadius,
      }}
    >
      {glass === undefined ? null : (
        <GlassBackground
          glassStyle={glass.style}
          tint={glass.tint}
          fallbackColor={theme.background}
          layout={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
          style={{ cornerRadius: cornerRadius }}
        />
      )}
      {children}
    </View>
  )
}
