import type { InkType } from '../types/InkType'
import type { Tool } from '../types/Tool'
import type { Instrument } from './Instrument'

export type InkTool = Extract<Tool, { type: 'ink' }>
export type EraserTool = Extract<Tool, { type: 'eraser' }>
export type LassoTool = Extract<Tool, { type: 'lasso' }>

/** The last tool used with each instrument. */
export interface RememberedTools {
  pen: InkTool
  marker: InkTool
  pencil: InkTool
  eraser: EraserTool
  lasso: LassoTool
}

export const defaultTools: RememberedTools = {
  pen: { type: 'ink', ink: 'pen', color: 0x000000ff, width: 4 },
  marker: { type: 'ink', ink: 'marker', color: 0xffcc00ff, width: 20 },
  pencil: { type: 'ink', ink: 'pencil', color: 0x000000ff, width: 3 },
  eraser: { type: 'eraser', mode: 'stroke', width: 16 },
  lasso: { type: 'lasso' },
}

export function instrumentOf(tool: Tool): Instrument {
  switch (tool.type) {
    case 'ink':
      return tool.ink
    case 'eraser':
      return 'eraser'
    case 'lasso':
      return 'lasso'
  }
}

export function remember(tools: RememberedTools, tool: Tool): RememberedTools {
  switch (tool.type) {
    case 'ink':
      return rememberInk(tools, tool.ink, tool)
    case 'eraser':
      return { ...tools, eraser: tool }
    case 'lasso':
      return { ...tools, lasso: tool }
  }
}

function rememberInk(tools: RememberedTools, ink: InkType, tool: InkTool): RememberedTools {
  switch (ink) {
    case 'pen':
      return { ...tools, pen: tool }
    case 'marker':
      return { ...tools, marker: tool }
    case 'pencil':
      return { ...tools, pencil: tool }
  }
}
