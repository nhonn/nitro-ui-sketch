import { useLayoutEffect, useRef, useState } from 'react'
import { TapGestureRecognizer } from 'nitro-ui-renderer'

/**
 * Returns a tap recognizer list that calls the latest `onPress`, or undefined when `onPress` is undefined.
 * The recognizer lives as long as the component, so a new handler on each render does not recreate it.
 */
export function usePress(onPress: (() => void) | undefined): TapGestureRecognizer[] | undefined {
  const handler = useRef(onPress)
  const [recognizers] = useState(() => {
    const tap = new TapGestureRecognizer()
    tap.onTap = () => handler.current?.()
    return [tap]
  })
  useLayoutEffect(() => {
    handler.current = onPress
  }, [onPress])
  return onPress === undefined ? undefined : recognizers
}
