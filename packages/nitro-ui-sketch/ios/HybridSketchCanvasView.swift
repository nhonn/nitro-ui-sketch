internal import NitroModules
internal import NitroUIRenderer
internal import NitroUiSketchObjC
internal import UIKit

final class HybridSketchCanvasView: HybridSketchCanvasViewSpec {
  typealias AllowedChildrenType = Never

  let view = SketchMetalView()
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  var engineId: Double { Double(view.engineId) }

  deinit {
    // JavaScript may release the hybrid off the main thread; the engine is torn down on main.
    let view = view
    DispatchQueue.main.async { view.releaseEngine() }
  }
}
