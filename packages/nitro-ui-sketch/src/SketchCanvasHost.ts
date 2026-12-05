import { registerView, viewPropsSetters, type SharedViewProps } from 'nitro-ui-renderer'
import { CanvasController } from './specs/CanvasController.nitro'
import type { Drawing } from './specs/Drawing.nitro'
import { SketchCanvasView } from './specs/SketchCanvasView.nitro'
import type { DrawingPolicy } from './types/DrawingPolicy'
import type { Size } from './types/Size'
import type { Tool } from './types/Tool'

/** Props applied to the native canvas view. */
export type SketchCanvasHostProps = Omit<SharedViewProps, 'children'> & {
  /** Active tool. Default: a black 4 pt pen. */
  tool?: Tool
  /** Drawing to show and edit. Default: the canvas's own empty drawing. */
  drawing?: Drawing
  /** Which touches draw. Default `anyInput`. */
  drawingPolicy?: DrawingPolicy
  /** Smallest zoom. Default 1. */
  minimumZoom?: number
  /** Largest zoom. Default 1, which disables zooming. */
  maximumZoom?: number
  /** Scrollable content size in points. Default: the view's own size. */
  contentSize?: Size
  /** Shows the ruler; see `CanvasController.rulerActive`. Default `false`. */
  rulerActive?: boolean
}

declare module 'nitro-ui-renderer' {
  interface ViewDefinitionMap {
    SketchCanvasView: { view: SketchCanvasView; props: SketchCanvasHostProps }
  }
}

const defaultTool: Tool = { type: 'ink', ink: 'pen', color: 0x000000ff, width: 4 }

const controllers = new WeakMap<SketchCanvasView, CanvasController>()

/** Returns the controller of a canvas view created by {@linkcode SketchCanvasHost}. */
export function controllerOf(view: SketchCanvasView): CanvasController {
  const controller = controllers.get(view)
  if (controller === undefined) {
    throw new Error('nitro-ui-sketch: this view has no canvas controller')
  }
  return controller
}

function applyTool(controller: CanvasController, tool: Tool): void {
  switch (tool.type) {
    case 'ink':
      controller.setInkingTool({ type: tool.ink, color: tool.color, width: tool.width })
      return
    case 'eraser':
      controller.setEraserTool(tool.mode, tool.width)
      return
    case 'lasso':
      controller.setLassoTool()
      return
  }
}

/** The native canvas host component. Use `SketchCanvas` instead. */
export const SketchCanvasHost = registerView(
  'SketchCanvasView',
  () => {
    const view = new SketchCanvasView()
    controllers.set(view, CanvasController.forEngine(view.engineId))
    return view
  },
  {
    ...viewPropsSetters,
    tool: (view, tool) => {
      applyTool(controllerOf(view), tool ?? defaultTool)
    },
    drawing: (view, drawing) => {
      if (drawing !== undefined) {
        controllerOf(view).drawing = drawing
      }
    },
    drawingPolicy: (view, drawingPolicy) => {
      controllerOf(view).drawingPolicy = drawingPolicy ?? 'anyInput'
    },
    minimumZoom: (view, minimumZoom) => {
      controllerOf(view).minimumZoom = minimumZoom ?? 1
    },
    maximumZoom: (view, maximumZoom) => {
      controllerOf(view).maximumZoom = maximumZoom ?? 1
    },
    contentSize: (view, contentSize) => {
      controllerOf(view).contentSize = contentSize
    },
    rulerActive: (view, rulerActive) => {
      controllerOf(view).rulerActive = rulerActive ?? false
    },
  },
)
