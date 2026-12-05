import type { ReactElement, ReactNode } from 'react'
import { View, type ColorValue, type LinearGradientBackground } from 'nitro-ui-renderer'

interface ConeProps {
  /** Width of the base in points. */
  base: number
  /** Distance from the base to the apex in points. */
  height: number
  /** Fill. A gradient from `{ x: 0, y: 1 }` to `{ x: 1, y: 0 }` runs left to right across the cone. */
  fill: ColorValue | LinearGradientBackground
  /** Drawn inside the cone's rotated square; horizontal lines appear diagonal. */
  children?: ReactNode
}

/**
 * An isosceles triangle pointing up. Views are rectangles, so it is a square rotated 45°,
 * stretched vertically around its centre on the base line and clipped to its upper half.
 */
export function Cone({ base, height, fill, children }: ConeProps): ReactElement {
  const side = base / Math.SQRT2
  return (
    <View layout={{ width: base, height: height, overflow: 'hidden' }}>
      <View
        layout={{
          position: 'absolute',
          left: 0,
          top: height - base / 2,
          width: base,
          height: base,
          alignItems: 'center',
          justifyContent: 'center',
        }}
        style={{ scaleY: (2 * height) / base }}
      >
        <View
          layout={{ width: side, height: side, overflow: 'hidden' }}
          style={{ rotate: 45, background: fill }}
        >
          {children}
        </View>
      </View>
    </View>
  )
}
