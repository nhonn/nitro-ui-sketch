#include <NitroUiSketch/HybridCanvasController.hpp>
#include <NitroUiSketch/HybridDrawing.hpp>

#include "Conversions.hpp"
#include "sketch/engine/Engine.hpp"
#include "sketch/engine/EngineRegistry.hpp"

#include <algorithm>
#include <cmath>
#include <stdexcept>
#include <string>

namespace margelo::nitro::nitrouisketch {

namespace {

float requirePositive(double value, const char* message) {
  if (!std::isfinite(value) || !(value > 0)) {
    throw std::invalid_argument(message);
  }
  return static_cast<float>(value);
}

constexpr const char* kWidthMessage = "nitro-ui-sketch: tool width must be above zero";
constexpr const char* kZoomMessage = "nitro-ui-sketch: zoom limits must satisfy 0 < minimum <= maximum";

} // namespace

HybridCanvasController::HybridCanvasController(const std::shared_ptr<sketch::Engine>& engine)
    : _engine(engine) {}

std::shared_ptr<HybridCanvasControllerSpec> HybridCanvasController::forEngine(double engineId) {
  std::shared_ptr<sketch::Engine> engine;
  if (engineId >= 1 && engineId <= 4294967295.0 && std::trunc(engineId) == engineId) {
    engine = sketch::EngineRegistry::find(static_cast<uint32_t>(engineId));
  }
  if (engine == nullptr) {
    throw std::runtime_error("nitro-ui-sketch: no canvas engine with id " + std::to_string(engineId));
  }
  return std::make_shared<HybridCanvasController>(engine);
}

std::shared_ptr<sketch::Engine> HybridCanvasController::engine() const {
  auto engine = _engine.lock();
  if (engine == nullptr) {
    throw std::runtime_error("nitro-ui-sketch: the canvas view of this controller was released");
  }
  return engine;
}

std::shared_ptr<HybridDrawingSpec> HybridCanvasController::getDrawing() {
  auto engine = this->engine();
  auto host = std::static_pointer_cast<HybridDrawing>(engine->drawingHostHandle());
  if (host == nullptr || host->model() != engine->drawing()) {
    host = std::make_shared<HybridDrawing>(engine->drawing());
    engine->setDrawingHostHandle(host);
  }
  return host;
}

void HybridCanvasController::setDrawing(const std::shared_ptr<HybridDrawingSpec>& drawing) {
  auto host = std::dynamic_pointer_cast<HybridDrawing>(drawing);
  if (host == nullptr) {
    throw std::invalid_argument("nitro-ui-sketch: expected a Drawing created by nitro-ui-sketch");
  }
  engine()->setDrawing(host->model(), host);
}

DrawingPolicy HybridCanvasController::getDrawingPolicy() {
  return fromSketch(engine()->drawingPolicy());
}

void HybridCanvasController::setDrawingPolicy(DrawingPolicy drawingPolicy) {
  engine()->setDrawingPolicy(toSketch(drawingPolicy));
}

double HybridCanvasController::getMinimumZoom() {
  return engine()->minimumZoom();
}

void HybridCanvasController::setMinimumZoom(double minimumZoom) {
  auto engine = this->engine();
  const float minimum = requirePositive(minimumZoom, kZoomMessage);
  // Last setter wins, so props can be applied in any order.
  engine->setZoomLimits(minimum, std::max(minimum, engine->maximumZoom()));
}

double HybridCanvasController::getMaximumZoom() {
  return engine()->maximumZoom();
}

void HybridCanvasController::setMaximumZoom(double maximumZoom) {
  auto engine = this->engine();
  const float maximum = requirePositive(maximumZoom, kZoomMessage);
  engine->setZoomLimits(std::min(engine->minimumZoom(), maximum), maximum);
}

std::optional<Size> HybridCanvasController::getContentSize() {
  const auto size = engine()->contentSize();
  return size.has_value() ? std::optional<Size>(fromSketch(*size)) : std::nullopt;
}

void HybridCanvasController::setContentSize(const std::optional<Size>& contentSize) {
  if (contentSize.has_value() && (!(contentSize->width >= 0) || !(contentSize->height >= 0) ||
                                  !std::isfinite(contentSize->width) || !std::isfinite(contentSize->height))) {
    throw std::invalid_argument("nitro-ui-sketch: content size must be finite and not negative");
  }
  engine()->setContentSize(contentSize.has_value() ? std::optional<sketch::Size>(toSketch(*contentSize))
                                                   : std::nullopt);
}

bool HybridCanvasController::getRulerActive() {
  return engine()->rulerActive();
}

void HybridCanvasController::setRulerActive(bool rulerActive) {
  engine()->setRulerActive(rulerActive);
}

Viewport HybridCanvasController::getViewport() {
  return fromSketch(engine()->viewport());
}

double HybridCanvasController::getSelectedStrokeCount() {
  return static_cast<double>(engine()->selection().size());
}

void HybridCanvasController::setInkingTool(const Ink& ink) {
  requirePositive(ink.width, kWidthMessage);
  sketch::Tool tool;
  tool.kind = sketch::ToolKind::Ink;
  tool.ink = toSketch(ink);
  engine()->setTool(tool);
}

void HybridCanvasController::setEraserTool(EraserMode mode, double width) {
  sketch::Tool tool;
  tool.kind = sketch::ToolKind::Eraser;
  tool.eraserMode = toSketch(mode);
  tool.eraserWidth = requirePositive(width, kWidthMessage);
  engine()->setTool(tool);
}

void HybridCanvasController::setLassoTool() {
  sketch::Tool tool;
  tool.kind = sketch::ToolKind::Lasso;
  engine()->setTool(tool);
}

void HybridCanvasController::setViewport(const Viewport& viewport) {
  if (!std::isfinite(viewport.zoom) || !std::isfinite(viewport.x) || !std::isfinite(viewport.y)) {
    throw std::invalid_argument("nitro-ui-sketch: viewport values must be finite");
  }
  engine()->setViewport(toSketch(viewport));
}

std::vector<std::shared_ptr<HybridStrokeSpec>> HybridCanvasController::getSelection() {
  const auto& selection = engine()->selection();
  std::vector<std::shared_ptr<HybridStrokeSpec>> result;
  result.reserve(selection.size());
  for (const auto& stroke : selection) result.push_back(fromSketch(stroke));
  return result;
}

void HybridCanvasController::setSelection(const std::vector<std::shared_ptr<HybridStrokeSpec>>& strokes) {
  sketch::StrokeList list;
  list.reserve(strokes.size());
  for (const auto& stroke : strokes) list.push_back(toSketch(stroke));
  engine()->setSelection(std::move(list));
}

void HybridCanvasController::deleteSelection() {
  engine()->deleteSelection();
}

void HybridCanvasController::duplicateSelection() {
  engine()->duplicateSelection();
}

void HybridCanvasController::setSelectionColor(double color) {
  engine()->setSelectionColor(toSketchColor(color));
}

ListenerSubscription HybridCanvasController::addOnSelectionChangeListener(
    const Callback<void(double /* selectedStrokeCount */)>& listener) {
  auto engine = this->engine();
  const uint32_t token =
      engine->addSelectionListener([listener](size_t count) { listener.callAndForget(static_cast<double>(count)); });
  std::weak_ptr<sketch::Engine> weak = engine;
  return ListenerSubscription(Callback<void()>::make([weak, token] {
    if (auto engine = weak.lock()) engine->removeListener(token);
  }));
}

ListenerSubscription HybridCanvasController::addOnViewportChangeListener(
    const Callback<void(const Viewport& /* viewport */)>& listener) {
  auto engine = this->engine();
  const uint32_t token = engine->addViewportListener(
      [listener](const sketch::Viewport& viewport) { listener.callAndForget(fromSketch(viewport)); });
  std::weak_ptr<sketch::Engine> weak = engine;
  return ListenerSubscription(Callback<void()>::make([weak, token] {
    if (auto engine = weak.lock()) engine->removeListener(token);
  }));
}

ListenerSubscription HybridCanvasController::addOnTouchDownListener(const Callback<void()>& listener) {
  auto engine = this->engine();
  const uint32_t token = engine->addTouchDownListener([listener] { listener.callAndForget(); });
  std::weak_ptr<sketch::Engine> weak = engine;
  return ListenerSubscription(Callback<void()>::make([weak, token] {
    if (auto engine = weak.lock()) engine->removeListener(token);
  }));
}

} // namespace margelo::nitro::nitrouisketch
