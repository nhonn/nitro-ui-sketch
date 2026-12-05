#include "sketch/render/RulerPainter.hpp"

#include "sketch/render/StrokePainter.hpp"

#include "tgfx/core/Canvas.h"
#include "tgfx/core/Font.h"
#include "tgfx/core/Typeface.h"

#include <cmath>
#include <memory>
#include <numbers>
#include <string>
#include <vector>

namespace sketch {

namespace {

constexpr uint32_t kBandColor = 0xE5E5EAE6;
constexpr uint32_t kEdgeColor = 0x8E8E93FF;
constexpr uint32_t kTickColor = 0x48484AFF;
constexpr float kTickSpacing = 10;
constexpr float kLabelSize = 17;

/** Render thread only. `nullptr` when the system font is missing: the label is then left out. */
const std::shared_ptr<tgfx::Typeface>& labelTypeface() {
  static const std::shared_ptr<tgfx::Typeface> typeface =
#if defined(__ANDROID__)
      tgfx::Typeface::MakeFromPath("/system/fonts/Roboto-Regular.ttf");
#else
      tgfx::Typeface::MakeFromName("Helvetica Neue", "Medium");
#endif
  return typeface;
}

tgfx::Paint linePaint(uint32_t color) {
  tgfx::Paint paint;
  paint.setAntiAlias(true);
  paint.setStyle(tgfx::PaintStyle::Stroke);
  paint.setStrokeWidth(1);
  paint.setColor(toColor(color));
  return paint;
}

/** `radians` as degrees in (-90, 90]: the band looks the same turned half way, and the label stays upright. */
float uprightDegrees(float radians) {
  float degrees = std::fmod(radians * 180 / std::numbers::pi_v<float>, 180.0f);
  if (degrees > 90) degrees -= 180;
  if (degrees <= -90) degrees += 180;
  return degrees;
}

float tickLength(long index) {
  if (index % 10 == 0) return 18;
  if (index % 5 == 0) return 12;
  return 7;
}

void drawLabel(tgfx::Canvas* canvas, int degrees) {
  const auto& typeface = labelTypeface();
  if (typeface == nullptr) return;
  const tgfx::Font font(typeface, kLabelSize);
  std::vector<tgfx::Unichar> characters;
  for (const char digit : std::to_string(degrees)) characters.push_back(digit);
  characters.push_back(0x00B0);
  std::vector<tgfx::GlyphID> glyphs;
  std::vector<tgfx::Point> positions;
  float x = 0;
  for (const tgfx::Unichar character : characters) {
    const tgfx::GlyphID glyph = font.getGlyphID(character);
    glyphs.push_back(glyph);
    positions.push_back(tgfx::Point::Make(x, 0.0f));
    x += font.getAdvance(glyph);
  }
  const auto metrics = font.getMetrics();
  const float baseline = -(metrics.ascent + metrics.descent) / 2;
  for (auto& position : positions) {
    position.x -= x / 2;
    position.y = baseline;
  }
  tgfx::Paint paint;
  paint.setAntiAlias(true);
  paint.setColor(toColor(kTickColor));
  canvas->drawGlyphs(glyphs.data(), positions.data(), glyphs.size(), font, paint);
}

} // namespace

void drawRuler(tgfx::Canvas* canvas, const Ruler& ruler, Size viewSize, float pixelRatio) {
  const float half = Ruler::kThickness / 2;
  // The centre stays in the view, so this reaches past every corner.
  const float reach = std::hypot(viewSize.width, viewSize.height) + Ruler::kThickness;
  canvas->save();
  canvas->resetMatrix();
  canvas->scale(pixelRatio, pixelRatio);
  canvas->translate(ruler.center.x, ruler.center.y);
  canvas->rotate(uprightDegrees(ruler.angle));

  tgfx::Paint band;
  band.setAntiAlias(true);
  band.setColor(toColor(kBandColor));
  canvas->drawRect(tgfx::Rect::MakeLTRB(-reach, -half, reach, half), band);
  const auto edge = linePaint(kEdgeColor);
  canvas->drawLine(-reach, -half, reach, -half, edge);
  canvas->drawLine(-reach, half, reach, half, edge);

  tgfx::Path ticks;
  const long count = static_cast<long>(reach / kTickSpacing);
  for (long index = -count; index <= count; ++index) {
    const float x = static_cast<float>(index) * kTickSpacing;
    const float length = tickLength(index);
    ticks.moveTo(x, -half);
    ticks.lineTo(x, -half + length);
    ticks.moveTo(x, half);
    ticks.lineTo(x, half - length);
  }
  canvas->drawPath(ticks, linePaint(kTickColor));

  drawLabel(canvas, rulerDegrees(ruler.angle));
  canvas->restore();
}

} // namespace sketch
