internal import UIKit

@available(iOS 26.0, *)
extension GlassStyle {
  func toUIGlassEffectStyle() -> UIGlassEffect.Style {
    switch self {
    case .regular:
      return .regular
    case .clear:
      return .clear
    }
  }
}
