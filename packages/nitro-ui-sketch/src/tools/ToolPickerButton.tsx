import type { ReactElement, ReactNode } from 'react'
import { Text, View } from 'nitro-ui-renderer'
import type { ToolPicker } from './ToolPicker'
import { useToolPickerTheme, type ToolPickerTheme } from './ToolPickerTheme'
import { usePress } from './usePress'

/** Props of {@linkcode ToolPickerButton}. */
export interface ToolPickerButtonProps {
  /** A short glyph such as `'↶'`, or custom content such as an `Image`. */
  children: ReactNode
  /** Called on tap. */
  onPress: () => void
  /** Dims the button and ignores taps. @default false */
  disabled?: boolean
  /** Diameter in points. @default 32 */
  size?: number
  /** Colours. Default: the preset for the current colour scheme. */
  theme?: ToolPickerTheme
}

/**
 * A round button styled like the undo and redo buttons of {@linkcode ToolPicker}.
 * Pass it to {@linkcode ToolPicker}'s `accessory` prop for extra actions.
 */
export function ToolPickerButton({
  children,
  onPress,
  disabled = false,
  size = 32,
  theme,
}: ToolPickerButtonProps): ReactElement {
  const resolved = useToolPickerTheme(theme)
  const gestures = usePress(disabled ? undefined : onPress)
  return (
    <View
      gestureRecognizers={gestures}
      layout={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      style={{
        background: resolved.controlBackground,
        cornerRadius: size / 2,
        opacity: disabled ? 0.35 : 1,
      }}
    >
      {typeof children === 'string' ? (
        <Text fontSize={size * 0.5} fontWeight="semibold" color={resolved.foreground}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  )
}
