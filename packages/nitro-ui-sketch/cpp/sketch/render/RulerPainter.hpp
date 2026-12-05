#pragma once

#include "sketch/geometry/Ruler.hpp"

namespace tgfx {
class Canvas;
}

namespace sketch {

/** Draws the ruler across a view of `viewSize` points: its band, tick marks and angle. */
void drawRuler(tgfx::Canvas* canvas, const Ruler& ruler, Size viewSize, float pixelRatio);

} // namespace sketch
