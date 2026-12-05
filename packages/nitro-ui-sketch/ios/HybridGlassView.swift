internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

final class HybridGlassView: HybridGlassViewSpec {
  typealias AllowedChildrenType = Never

  let view = GlassBackdropView()
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  var glassStyle: GlassStyle {
    get { view.glassStyle }
    set { view.glassStyle = newValue }
  }

  var glassTint: Double? {
    didSet { view.glassTint = glassTint.flatMap(UIColor.init(rgbaValue:)) }
  }

  var fallbackColor: Double? {
    didSet { view.fallbackColor = fallbackColor.flatMap(UIColor.init(rgbaValue:)) }
  }

  // Glass ignores the layer's corner radius; the backdrop applies it to the glass shape as well.
  var cornerRadius: Double {
    get { view.cornerRadius }
    set { view.cornerRadius = newValue }
  }
}
