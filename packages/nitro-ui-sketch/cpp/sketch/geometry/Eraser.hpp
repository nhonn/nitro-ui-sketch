#pragma once

#include "sketch/model/Stroke.hpp"

namespace sketch {

/** Strokes touched by an eraser of `radius` swept from `a` to `b` (content space). */
StrokeList hitStrokes(const StrokeList& strokes, Point a, Point b, float radius);

struct SplitResult {
  bool changed = false;
  StrokeList pieces;
};

/** Cuts the part of `stroke` within `radius` of segment a-b; remaining runs of 2+ points become new strokes. */
SplitResult splitStroke(const StrokeRef& stroke, Point a, Point b, float radius);

} // namespace sketch
