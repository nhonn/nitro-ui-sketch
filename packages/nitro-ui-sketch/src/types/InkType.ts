/**
 * Ink families.
 * - `pen` varies width with pressure.
 * - `marker` is a translucent constant-width highlighter.
 * - `pencil` is grainy and widens with stylus tilt.
 * - `monoline` is an opaque line of constant width, ignoring pressure.
 * - `fountainPen` has a 45° broad nib: thick across it, a hairline along it, fuller with pressure.
 * - `watercolor` is a translucent wash with soft edges and pigment blooms that darkens where strokes overlap.
 * - `crayon` is waxy with paper-grain gaps and widens with stylus tilt.
 */
export type InkType =
  'pen' | 'marker' | 'pencil' | 'monoline' | 'fountainPen' | 'watercolor' | 'crayon'
