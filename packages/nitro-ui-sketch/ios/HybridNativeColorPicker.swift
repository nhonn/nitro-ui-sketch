internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

final class HybridNativeColorPicker: HybridNativeColorPickerSpec {
  static func present(
    presenter: any HybridViewControllerSpec,
    color: Double,
    onSelectColor: any Callback<Double, Void>
  ) throws {
    guard let selectedColor = UIColor(rgbaValue: color) else {
      throw RuntimeError("NativeColorPicker.present: \(color) is not a 0xRRGGBBAA colour")
    }
    let picker = ColorPickerController(selectedColor: selectedColor, onSelectColor: onSelectColor)
    presenter.viewController.topPresentedViewController.present(picker, animated: true)
  }
}
