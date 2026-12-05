import { useMemo } from 'react'
import { TapGestureRecognizer, Text, View } from 'nitro-ui-renderer'

interface ButtonProps {
  title: string
  onPress: () => void
  /** Highlights the button, e.g. the active tool. */
  selected?: boolean
}

export function Button({ title, onPress, selected }: ButtonProps) {
  const gestures = useMemo(() => {
    const tap = new TapGestureRecognizer()
    tap.onTap = onPress
    return [tap]
  }, [onPress])
  return (
    <View
      gestureRecognizers={gestures}
      style={{ cornerRadius: 10, background: selected === true ? 0x0b57d0ff : 0x1a73e8ff }}
      layout={{ paddingVertical: 8, paddingHorizontal: 12, alignItems: 'center' }}
    >
      <Text color="white" fontWeight="semibold">
        {title}
      </Text>
    </View>
  )
}
