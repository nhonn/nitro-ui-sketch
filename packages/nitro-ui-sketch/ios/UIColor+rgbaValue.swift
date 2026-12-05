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

  /// The colour as a JavaScript `0xRRGGBBAA` number, clamped to sRGB, or nil if it has no RGB form.
  var rgbaValue: Double? {
    var red: CGFloat = 0
    var green: CGFloat = 0
    var blue: CGFloat = 0
    var alpha: CGFloat = 0
    guard getRed(&red, green: &green, blue: &blue, alpha: &alpha),
          red.isFinite, green.isFinite, blue.isFinite, alpha.isFinite else {
      return nil
    }

    func byte(_ component: CGFloat) -> UInt32 {
      return UInt32((min(1, max(0, component)) * 255).rounded())
    }
    let rgba = (byte(red) << 24) | (byte(green) << 16) | (byte(blue) << 8) | byte(alpha)
    return Double(rgba)
  }
}
