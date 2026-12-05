internal import NitroUIRenderer
internal import UIKit

extension UIColor {
  /// Creates a colour from a JavaScript `0xRRGGBBAA` number, or fails if it is not a 32-bit unsigned integer.
  convenience init?(rgbaValue: Double) {
    guard let rgba = UInt32(exactly: rgbaValue) else {
      return nil
    }
    self.init(rgba: rgba)
  }
}
