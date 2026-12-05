#include "check.hpp"

#include "sketch/model/Drawing.hpp"

#include <limits>

using namespace sketch;

namespace {

StrokeRef dot(float x) {
  return Stroke::make(Ink{}, {StrokePoint{x, 0, 0, 2, 1, 0, 1.5f}});
}

} // namespace

void drawingTests() {
  CHECK_THROWS(Stroke::make(Ink{}, {}), "at least one point");
  CHECK_THROWS(Stroke::make(Ink{}, {StrokePoint{0, std::numeric_limits<float>::quiet_NaN(), 0, 1, 1, 0, 0}}),
               "must be finite");
  {
    const auto a = dot(0);
    const auto b = a->translated(1, 0);
    CHECK(a->id() != b->id());
    CHECK(a->bounds().x == -1 && a->bounds().width == 2);
  }

  Drawing drawing;
  int notifications = 0;
  const uint32_t token = drawing.addListener([&] { ++notifications; });

  const auto first = dot(1);
  drawing.beginTransaction();
  drawing.append(first);
  drawing.append(dot(2));
  drawing.remove(first);
  drawing.endTransaction();
  CHECK(notifications == 1);
  CHECK(drawing.strokes()->size() == 1);
  CHECK(drawing.undo());
  CHECK(drawing.strokes()->empty());
  CHECK(!drawing.canUndo());
  CHECK(drawing.canRedo());
  CHECK(drawing.redo());
  CHECK(drawing.strokes()->size() == 1);
  CHECK(drawing.undo());
  drawing.append(dot(3));
  CHECK(!drawing.canRedo());

  const int before = notifications;
  CHECK(!drawing.remove(first));
  drawing.replace({}, {});
  drawing.beginTransaction();
  drawing.endTransaction();
  CHECK(notifications == before);

  drawing.removeListener(token);
  drawing.clear();
  CHECK(notifications == before);
  drawing.clear();

  Drawing history;
  for (int i = 0; i < 101; ++i) {
    history.append(dot(static_cast<float>(i)));
  }
  int undos = 0;
  while (history.undo()) {
    ++undos;
  }
  CHECK(undos == 100);
  CHECK(history.strokes()->size() == 1);

  const auto copy = history.copy();
  CHECK(copy->strokes()->size() == 1 && !copy->canUndo() && !copy->canRedo());
}
