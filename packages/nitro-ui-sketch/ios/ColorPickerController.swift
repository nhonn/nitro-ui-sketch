internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

/// The system colour picker with opacity, reporting each picked colour as `0xRRGGBBAA`.
/// It is its own delegate, so UIKit's presentation keeps the callback alive exactly as long as the sheet.
final class ColorPickerController: UIColorPickerViewController, UIColorPickerViewControllerDelegate {
  private let onSelectColor: any Callback<Double, Void>

  init(selectedColor: UIColor, onSelectColor: any Callback<Double, Void>) {
    self.onSelectColor = onSelectColor
    super.init()
    self.selectedColor = selectedColor
    supportsAlpha = true
    delegate = self
    sheetPresentationController?.detents = [.medium(), .large()]
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) {
    fatalError("init(coder:) is not supported")
  }

  func colorPickerViewController(
    _ viewController: UIColorPickerViewController,
    didSelect color: UIColor,
    continuously: Bool
  ) {
    guard let rgba = color.rgbaValue else {
      return
    }
    do {
      try onSelectColor.callSync(rgba)
    } catch {
      UIErrorHandler.report(error)
    }
  }
}
