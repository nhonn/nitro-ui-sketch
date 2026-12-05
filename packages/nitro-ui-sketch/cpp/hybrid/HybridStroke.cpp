#include <NitroUiSketch/HybridStroke.hpp>

#include "Conversions.hpp"

namespace margelo::nitro::nitrouisketch {

HybridStroke::HybridStroke(sketch::StrokeRef stroke) : _stroke(std::move(stroke)) {}

double HybridStroke::getId() {
  return static_cast<double>(_stroke->id());
}

Ink HybridStroke::getInk() {
  return fromSketch(_stroke->ink());
}

Rect HybridStroke::getBounds() {
  return fromSketch(_stroke->bounds());
}

double HybridStroke::getPointCount() {
  return static_cast<double>(_stroke->points().size());
}

std::vector<StrokePoint> HybridStroke::getPoints() {
  std::vector<StrokePoint> points;
  points.reserve(_stroke->points().size());
  for (const auto& point : _stroke->points()) points.push_back(fromSketch(point));
  return points;
}

size_t HybridStroke::getExternalMemorySize() noexcept {
  return _stroke->points().size() * sizeof(sketch::StrokePoint);
}

} // namespace margelo::nitro::nitrouisketch
