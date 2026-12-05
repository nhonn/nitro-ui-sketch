#pragma once

#include "sketch/model/Types.hpp"

#include <cstdint>
#include <memory>
#include <vector>

namespace sketch {

class Stroke;
using StrokeRef = std::shared_ptr<const Stroke>;
using StrokeList = std::vector<StrokeRef>;

/** An immutable stroke. Every stroke gets a process-wide unique id. */
class Stroke final {
 public:
  /** Throws `std::invalid_argument` for empty or non-finite input. */
  static StrokeRef make(Ink ink, std::vector<StrokePoint> points);

  uint32_t id() const { return _id; }
  const Ink& ink() const { return _ink; }
  const std::vector<StrokePoint>& points() const { return _points; }
  /** Union of the points inflated by half their size. */
  const Rect& bounds() const { return _bounds; }

  /** Same points with another ink, new id. */
  StrokeRef withInk(Ink ink) const;
  /** Moved by (dx, dy), new id. */
  StrokeRef translated(float dx, float dy) const;

  struct Token {};
  Stroke(Token, Ink ink, std::vector<StrokePoint> points);

 private:
  uint32_t _id;
  Ink _ink;
  std::vector<StrokePoint> _points;
  Rect _bounds;
};

/** Union of the bounds of `strokes`; a zero rect when empty. */
Rect boundsOf(const StrokeList& strokes);

} // namespace sketch
