#include "check.hpp"

#include "sketch/engine/Viewport.hpp"

#include <cmath>

using namespace sketch;

void viewportTests() {
  const Viewport start{1.5f, 20, 30};
  const Point focus{100, 100};
  const Point before = start.toContent(focus);
  const Viewport zoomed = zoomAbout(start, 2, focus);
  const Point after = zoomed.toContent(focus);
  CHECK(zoomed.zoom == 3);
  CHECK(std::abs(before.x - after.x) < 1e-4f && std::abs(before.y - after.y) < 1e-4f);

  const Size view{200, 100};
  const Viewport capped = clampViewport({10, 0, 0}, view, view, 1, 4);
  CHECK(capped.zoom == 4);

  const Viewport centred = clampViewport({1, 50, 50}, view, {100, 50}, 1, 1);
  CHECK(centred.x == -50 && centred.y == -25);

  const Viewport pinned = clampViewport({2, 500, -5}, view, view, 1, 4);
  CHECK(pinned.x == 100 && pinned.y == 0);
}
