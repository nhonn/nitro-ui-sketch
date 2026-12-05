#include "sketch/engine/Viewport.hpp"

#include <algorithm>

namespace sketch {

namespace {

float clampAxis(float offset, float content, float visible) {
  if (content <= visible) {
    return (content - visible) / 2;
  }
  return std::clamp(offset, 0.0f, content - visible);
}

} // namespace

Viewport clampViewport(Viewport viewport, Size view, Size content, float minimumZoom, float maximumZoom) {
  Viewport result;
  result.zoom = std::clamp(viewport.zoom, minimumZoom, maximumZoom);
  result.x = clampAxis(viewport.x, content.width, view.width / result.zoom);
  result.y = clampAxis(viewport.y, content.height, view.height / result.zoom);
  return result;
}

Viewport zoomAbout(Viewport viewport, float scale, Point focus) {
  const Point anchor = viewport.toContent(focus);
  Viewport result;
  result.zoom = viewport.zoom * scale;
  result.x = anchor.x - focus.x / result.zoom;
  result.y = anchor.y - focus.y / result.zoom;
  return result;
}

} // namespace sketch
