#pragma once

#include "sketch/model/Stroke.hpp"

#include <span>

namespace sketch {

/** Strokes with more than half of their points inside `polygon` (even-odd). */
StrokeList strokesInside(const StrokeList& strokes, std::span<const Point> polygon);

} // namespace sketch
