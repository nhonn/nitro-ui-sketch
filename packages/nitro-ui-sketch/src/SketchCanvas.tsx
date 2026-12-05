import { useImperativeHandle, useLayoutEffect, useRef, type ReactElement, type Ref } from 'react'
import { controllerOf, SketchCanvasHost, type SketchCanvasHostProps } from './SketchCanvasHost'
import type { CanvasController } from './specs/CanvasController.nitro'
import type { Drawing } from './specs/Drawing.nitro'
import type { SketchCanvasView } from './specs/SketchCanvasView.nitro'
import type { ToolPicker } from './tools/ToolPicker'
import type { Viewport } from './types/Viewport'

/** Props of {@linkcode SketchCanvas}. */
export interface SketchCanvasProps extends SketchCanvasHostProps {
  /** Receives the canvas's controller once the native view exists. */
  ref?: Ref<CanvasController>
  /** Called after each change of the shown drawing, including undo and redo. */
  onDrawingChange?: (drawing: Drawing) => void
  /** Called when the number of selected strokes changes. */
  onSelectionChange?: (selectedStrokeCount: number) => void
  /** Called when the canvas zooms or scrolls. */
  onViewportChange?: (viewport: Viewport) => void
  /**
   * Called when a finger or stylus first touches the canvas, whether it then draws, pans or moves the ruler.
   * Use it to dismiss popups such as the {@linkcode ToolPicker} options card.
   */
  onTouchDown?: () => void
}

function hostController(host: { current: SketchCanvasView | null }): CanvasController | undefined {
  const view = host.current
  return view === null ? undefined : controllerOf(view)
}

/**
 * A low-latency ink canvas with pens, erasers, lasso selection, zoom and undo.
 * Touch input never reaches JavaScript; observe results through the callbacks or the controller.
 */
export function SketchCanvas({
  ref,
  onDrawingChange,
  onSelectionChange,
  onViewportChange,
  onTouchDown,
  ...props
}: SketchCanvasProps): ReactElement {
  const host = useRef<SketchCanvasView | null>(null)
  const drawing = props.drawing

  useImperativeHandle(ref, () => {
    const view = host.current
    if (view === null) {
      throw new Error('nitro-ui-sketch: the native canvas view was not created')
    }
    return controllerOf(view)
  }, [])

  useLayoutEffect(() => {
    const controller = hostController(host)
    if (controller === undefined || onDrawingChange === undefined) {
      return undefined
    }
    const current = drawing ?? controller.drawing
    const subscription = current.addOnChangeListener(() => onDrawingChange(current))
    return () => subscription.remove()
  }, [drawing, onDrawingChange])

  useLayoutEffect(() => {
    const controller = hostController(host)
    if (controller === undefined || onSelectionChange === undefined) {
      return undefined
    }
    const subscription = controller.addOnSelectionChangeListener(onSelectionChange)
    return () => subscription.remove()
  }, [onSelectionChange])

  useLayoutEffect(() => {
    const controller = hostController(host)
    if (controller === undefined || onViewportChange === undefined) {
      return undefined
    }
    const subscription = controller.addOnViewportChangeListener(onViewportChange)
    return () => subscription.remove()
  }, [onViewportChange])

  useLayoutEffect(() => {
    const controller = hostController(host)
    if (controller === undefined || onTouchDown === undefined) {
      return undefined
    }
    const subscription = controller.addOnTouchDownListener(onTouchDown)
    return () => subscription.remove()
  }, [onTouchDown])

  return <SketchCanvasHost {...props} ref={host} />
}
