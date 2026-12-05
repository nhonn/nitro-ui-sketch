#pragma once

#include <NitroUiSketch/HybridStrokeSpec.hpp>

#include "sketch/model/Stroke.hpp"

namespace margelo::nitro::nitrouisketch {

/** JavaScript handle of an immutable `sketch::Stroke`. */
class HybridStroke final : public HybridStrokeSpec {
 public:
  explicit HybridStroke(sketch::StrokeRef stroke);

  double getId() override;
  Ink getInk() override;
  Rect getBounds() override;
  double getPointCount() override;
  std::vector<StrokePoint> getPoints() override;
  size_t getExternalMemorySize() noexcept override;

  const sketch::StrokeRef& stroke() const { return _stroke; }

 private:
  sketch::StrokeRef _stroke;
};

} // namespace margelo::nitro::nitrouisketch
