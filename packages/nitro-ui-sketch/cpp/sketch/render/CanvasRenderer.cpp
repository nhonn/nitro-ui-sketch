#include "sketch/render/CanvasRenderer.hpp"

#include "sketch/render/RulerPainter.hpp"
#include "sketch/render/StrokePainter.hpp"

#include "tgfx/core/Canvas.h"
#include "tgfx/core/Image.h"
#include "tgfx/core/Matrix.h"
#include "tgfx/core/PathEffect.h"
#include "tgfx/core/Surface.h"
#include "tgfx/gpu/Context.h"
#include "tgfx/gpu/Device.h"
#include "tgfx/gpu/Recording.h"
#include "tgfx/gpu/Window.h"

#include <cmath>
#include <unordered_set>

namespace sketch {

namespace {

constexpr uint32_t kLassoColor = 0x007AFFFF;
constexpr uint32_t kCursorColor = 0x8E8E93FF;

tgfx::Matrix viewMatrix(const Viewport& viewport, float pixelRatio) {
  auto matrix = tgfx::Matrix::MakeScale(pixelRatio * viewport.zoom);
  matrix.preTranslate(-viewport.x, -viewport.y);
  return matrix;
}

Rect visibleRect(const FrameState& frame) {
  return {frame.viewport.x, frame.viewport.y, frame.viewSize.width / frame.viewport.zoom,
          frame.viewSize.height / frame.viewport.zoom};
}

bool hasPrefix(const StrokeList& list, const StrokeList& prefix) {
  if (prefix.size() > list.size()) {
    return false;
  }
  for (size_t i = 0; i < prefix.size(); ++i) {
    if (list[i] != prefix[i]) {
      return false;
    }
  }
  return true;
}

tgfx::Paint outlinePaint(uint32_t color, float width) {
  tgfx::Paint paint;
  paint.setAntiAlias(true);
  paint.setStyle(tgfx::PaintStyle::Stroke);
  paint.setStrokeWidth(width);
  paint.setColor(toColor(color));
  return paint;
}

tgfx::Path dashed(tgfx::Path path, float pixelRatio) {
  const float intervals[2] = {6 * pixelRatio, 4 * pixelRatio};
  auto effect = tgfx::PathEffect::MakeDash(intervals, 2, 0);
  if (effect != nullptr) {
    effect->filterPath(&path);
  }
  return path;
}

} // namespace

CanvasRenderer::CanvasRenderer() = default;
CanvasRenderer::~CanvasRenderer() = default;

void CanvasRenderer::dropSurfaces() {
  _surface = nullptr;
  _committed = nullptr;
  _live = nullptr;
  _cacheValid = false;
  _cachedStrokes = nullptr;
  _liveHasContent = false;
  _liveDrawnSpans = 0;
}

void CanvasRenderer::release(const std::shared_ptr<tgfx::Window>& window) {
  if (window == nullptr) {
    dropSurfaces();
    return;
  }
  auto device = window->getDevice();
  auto* context = device == nullptr ? nullptr : device->lockContext();
  dropSurfaces();
  if (context != nullptr) {
    device->unlock();
  }
  _width = 0;
  _height = 0;
}

void CanvasRenderer::updateCommitted(tgfx::Context* context, const FrameState& frame) {
  if (_committed == nullptr) {
    _committed = tgfx::Surface::Make(context, _surface->width(), _surface->height(), false, 1, false, 0, nullptr);
    _cacheValid = false;
    if (_committed == nullptr) {
      return;
    }
  }
  const StrokeList& strokes = *frame.strokes;
  std::unordered_set<const Stroke*> dragged;
  for (const auto& stroke : frame.dragged) {
    dragged.insert(stroke.get());
  }
  const bool viewportMoved = frame.viewport != _cacheViewport;
  bool full = !_cacheValid || frame.dragged != _cachedDragged || (viewportMoved && !frame.gestureActive);
  if (!full && frame.strokes != _cachedStrokes) {
    if (hasPrefix(strokes, *_cachedStrokes)) {
      // Only appended strokes: draw them on top under the cache's own viewport.
      auto* canvas = _committed->getCanvas();
      canvas->setMatrix(viewMatrix(_cacheViewport, frame.pixelRatio));
      for (size_t i = _cachedStrokes->size(); i < strokes.size(); ++i) {
        if (!dragged.contains(strokes[i].get())) {
          drawStroke(canvas, *strokes[i], PaintTarget::Raster);
        }
      }
      canvas->resetMatrix();
      _cachedStrokes = frame.strokes;
    } else {
      full = true;
    }
  }
  if (!full) {
    return;
  }
  auto* canvas = _committed->getCanvas();
  canvas->clear(tgfx::Color::Transparent());
  canvas->setMatrix(viewMatrix(frame.viewport, frame.pixelRatio));
  const Rect visible = visibleRect(frame);
  for (const auto& stroke : strokes) {
    if (!dragged.contains(stroke.get()) && stroke->bounds().intersects(visible)) {
      drawStroke(canvas, *stroke, PaintTarget::Raster);
    }
  }
  canvas->resetMatrix();
  _cacheValid = true;
  _cachedStrokes = frame.strokes;
  _cachedDragged = frame.dragged;
  _cacheViewport = frame.viewport;
}

void CanvasRenderer::updateLive(tgfx::Context* context, const FrameState& frame) {
  if (_live == nullptr) {
    _live = tgfx::Surface::Make(context, _surface->width(), _surface->height(), false, 1, false, 0, nullptr);
    _liveHasContent = false;
    _liveDrawnSpans = 0;
    if (_live == nullptr) {
      return;
    }
  }
  if (frame.liveGeneration != _liveGeneration || frame.viewport != _liveViewport) {
    if (_liveHasContent) {
      _live->getCanvas()->clear(tgfx::Color::Transparent());
    }
    _liveHasContent = false;
    _liveDrawnSpans = 0;
    _liveGeneration = frame.liveGeneration;
    _liveViewport = frame.viewport;
  }
  if (!frame.liveActive) {
    return;
  }
  const auto& points = frame.livePoints;
  // Span i needs points i-1..i+2; it is final once a later point exists past i+1.
  const size_t settled = points.size() >= 2 ? points.size() - 2 : 0;
  if (settled > _liveDrawnSpans) {
    auto* canvas = _live->getCanvas();
    canvas->setMatrix(viewMatrix(frame.viewport, frame.pixelRatio));
    const auto discs = centerline(points, _liveDrawnSpans, settled);
    canvas->drawPath(outlinePath(discs), inkPaint(frame.liveInk, PaintTarget::Raster, true));
    canvas->resetMatrix();
    _liveDrawnSpans = settled;
    _liveHasContent = true;
  }
}

void CanvasRenderer::drawOverlays(tgfx::Surface* target, const FrameState& frame) {
  auto* canvas = target->getCanvas();
  const float scale = frame.viewport.zoom * frame.pixelRatio;
  const auto toPixel = [&](Point p) {
    return tgfx::Point::Make((p.x - frame.viewport.x) * scale, (p.y - frame.viewport.y) * scale);
  };
  if (frame.ruler.has_value()) {
    drawRuler(canvas, *frame.ruler, frame.viewSize, frame.pixelRatio);
  }
  if (frame.marquee.size() >= 2) {
    tgfx::Path path;
    path.moveTo(toPixel(frame.marquee.front()));
    for (size_t i = 1; i < frame.marquee.size(); ++i) {
      path.lineTo(toPixel(frame.marquee[i]));
    }
    path.close();
    canvas->drawPath(dashed(path, frame.pixelRatio), outlinePaint(kLassoColor, 1.5f * frame.pixelRatio));
  }
  if (frame.selectionBounds.has_value()) {
    const Rect bounds = frame.selectionBounds->offset(frame.dragTranslation.x, frame.dragTranslation.y);
    const auto topLeft = toPixel({bounds.x, bounds.y});
    const auto bottomRight = toPixel({bounds.right(), bounds.bottom()});
    const float inset = 6 * frame.pixelRatio;
    tgfx::Path path;
    path.addRect(topLeft.x - inset, topLeft.y - inset, bottomRight.x + inset, bottomRight.y + inset);
    canvas->drawPath(dashed(path, frame.pixelRatio), outlinePaint(kLassoColor, 1.5f * frame.pixelRatio));
  }
  if (frame.eraserCursor.has_value()) {
    const auto center = toPixel(frame.eraserCursor->center);
    canvas->drawCircle(center, frame.eraserCursor->radius * scale, outlinePaint(kCursorColor, frame.pixelRatio));
  }
}

void CanvasRenderer::render(const std::shared_ptr<tgfx::Window>& window, const FrameState& frame) {
  if (window == nullptr || frame.strokes == nullptr) {
    return;
  }
  const int width = static_cast<int>(std::lround(frame.viewSize.width * frame.pixelRatio));
  const int height = static_cast<int>(std::lround(frame.viewSize.height * frame.pixelRatio));
  if (width <= 0 || height <= 0) {
    return;
  }
  auto device = window->getDevice();
  if (device == nullptr) {
    return;
  }
  auto* context = device->lockContext();
  if (context == nullptr) {
    return;
  }
  if (width != _width || height != _height) {
    dropSurfaces();
    _width = width;
    _height = height;
  }
  if (_surface == nullptr) {
    _surface = tgfx::Surface::MakeFrom(context, window);
  }
  if (_surface == nullptr) {
    device->unlock();
    return;
  }

  updateCommitted(context, frame);
  updateLive(context, frame);

  auto* canvas = _surface->getCanvas();
  canvas->clear(tgfx::Color::Transparent());
  const auto view = viewMatrix(frame.viewport, frame.pixelRatio);
  if (_committed != nullptr && _cacheValid) {
    auto image = _committed->makeImageSnapshot();
    if (frame.viewport != _cacheViewport) {
      tgfx::Matrix inverse;
      if (viewMatrix(_cacheViewport, frame.pixelRatio).invert(&inverse)) {
        auto delta = view;
        delta.preConcat(inverse);
        canvas->setMatrix(delta);
      }
    }
    canvas->drawImage(image);
    canvas->resetMatrix();
  }
  if (!frame.dragged.empty()) {
    auto moved = view;
    moved.preTranslate(frame.dragTranslation.x, frame.dragTranslation.y);
    canvas->setMatrix(moved);
    for (const auto& stroke : frame.dragged) {
      drawStroke(canvas, *stroke, PaintTarget::Raster);
    }
    canvas->resetMatrix();
  }
  if (frame.liveActive && !frame.livePoints.empty()) {
    tgfx::Paint layerPaint;
    layerPaint.setAlpha(inkAlpha(frame.liveInk) * toColor(frame.liveInk.color).alpha);
    // One filter over the whole live stroke, so incremental spans blur without seams.
    layerPaint.setImageFilter(inkFilter(frame.liveInk, view.getMaxScale()));
    canvas->saveLayer(&layerPaint);
    if (_live != nullptr && _liveHasContent) {
      canvas->drawImage(_live->makeImageSnapshot());
    }
    std::vector<StrokePoint> tail = frame.livePoints;
    tail.insert(tail.end(), frame.predictedPoints.begin(), frame.predictedPoints.end());
    canvas->setMatrix(view);
    const auto discs = centerline(tail, _liveDrawnSpans, tail.size() - 1);
    canvas->drawPath(outlinePath(discs), inkPaint(frame.liveInk, PaintTarget::Raster, true));
    canvas->restore();
    canvas->resetMatrix();
  }
  drawOverlays(_surface.get(), frame);

  auto recording = context->flush();
  if (recording != nullptr) {
    context->submit(std::move(recording));
  }
  device->unlock();
}

} // namespace sketch
