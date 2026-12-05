/** The visible part of the content. */
export interface Viewport {
  /** Scale factor; 1 shows one content point per view point. */
  zoom: number
  /** Content x coordinate shown at the view's left edge. */
  x: number
  /** Content y coordinate shown at the view's top edge. */
  y: number
}
