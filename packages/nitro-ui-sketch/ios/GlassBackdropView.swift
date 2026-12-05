internal import UIKit

/// A rounded backdrop that shows Liquid Glass on iOS 26 and later, and `fallbackColor` on earlier versions.
final class GlassBackdropView: UIView {
  private let effectView = UIVisualEffectView()
  /// UIKit renders glass only when the effect is assigned to a view that is in a window and laid out.
  private var isEffectInstalled = false

  var glassStyle: GlassStyle = .regular {
    didSet {
      if oldValue != glassStyle { reinstallEffect() }
    }
  }

  var glassTint: UIColor? {
    didSet { reinstallEffect() }
  }

  var fallbackColor: UIColor? {
    didSet { updateFallback() }
  }

  var cornerRadius: Double = 0 {
    didSet { updateCorners() }
  }

  override init(frame: CGRect) {
    super.init(frame: frame)
    layer.cornerCurve = .continuous
    effectView.frame = bounds
    effectView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    effectView.isUserInteractionEnabled = false
    addSubview(effectView)
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) {
    fatalError("init(coder:) is not supported")
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    if !isEffectInstalled && window != nil {
      installEffect()
    }
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()
    if window == nil {
      isEffectInstalled = false
    } else {
      setNeedsLayout()
    }
  }

  private func reinstallEffect() {
    isEffectInstalled = false
    setNeedsLayout()
  }

  private func installEffect() {
    isEffectInstalled = true
    guard #available(iOS 26.0, *) else {
      return
    }
    let effect = UIGlassEffect(style: glassStyle.toUIGlassEffectStyle())
    effect.tintColor = glassTint
    // Assigning glass over a previous glass effect does not render the new one; reset it first.
    effectView.effect = UIVisualEffect()
    effectView.effect = effect
    updateCorners()
  }

  private func updateFallback() {
    if #available(iOS 26.0, *) {
      backgroundColor = nil
    } else {
      backgroundColor = fallbackColor
    }
  }

  private func updateCorners() {
    layer.cornerRadius = cornerRadius
    guard #available(iOS 26.0, *) else {
      return
    }
    let radius = UICornerRadius(floatLiteral: cornerRadius)
    effectView.cornerConfiguration = .corners(
      topLeftRadius: radius,
      topRightRadius: radius,
      bottomLeftRadius: radius,
      bottomRightRadius: radius
    )
  }
}
