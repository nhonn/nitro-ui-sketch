#pragma once

#include "sketch/model/Types.hpp"

namespace sketch {

/** `x`, `y` = content point at the view's top-left. Mapping: content = view / zoom + offset. */
struct Viewport {
  float zoom = 1;
  float x = 0;
  float y = 0;

  friend bool operator==(const Viewport&, const Viewport&) = default;

  Point toContent(Point view) const { return {view.x / zoom + x, view.y / zoom + y}; }
};

/** Clamps zoom to the limits and the offset to the content; content smaller than the view is centred. */
Viewport clampViewport(Viewport viewport, Size view, Size content, float minimumZoom, float maximumZoom);
/** Scales by `scale` keeping the content point under `focusInView` fixed. Does not clamp. */
Viewport zoomAbout(Viewport viewport, float scale, Point focusInView);

} // namespace sketch
