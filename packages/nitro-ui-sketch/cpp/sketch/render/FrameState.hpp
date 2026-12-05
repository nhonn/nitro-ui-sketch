#pragma once

#include "sketch/engine/Viewport.hpp"
#include "sketch/geometry/Ruler.hpp"
#include "sketch/geometry/StrokeGeometry.hpp"
#include "sketch/model/Stroke.hpp"

#include <cstdint>
#include <memory>
#include <optional>
#include <vector>

namespace sketch {

/** Everything one frame needs. The main thread publishes it; the render thread copies it. */
struct FrameState {
  std::shared_ptr<const StrokeList> strokes;
  Viewport viewport;
  bool gestureActive = false;
  Size viewSize;
  float pixelRatio = 1;

  bool liveActive = false;
  Ink liveInk;
  std::vector<StrokePoint> livePoints;
  std::vector<StrokePoint> predictedPoints;
  /** Bumped whenever a live stroke starts or ends. */
  uint64_t liveGeneration = 0;

  /** Content-space lasso polygon while drawing it. */
  std::vector<Point> marquee;
  /** Content-space bounds of the selection, before the drag translation. */
  std::optional<Rect> selectionBounds;
  /** Content-space eraser circle while erasing. */
  std::optional<Disc> eraserCursor;

  /** Strokes being dragged; drawn translated and left out of the committed cache. */
  StrokeList dragged;
  Point dragTranslation;

  /** The ruler in view points while it is shown. */
  std::optional<Ruler> ruler;
};

} // namespace sketch
