internal import UIKit

extension UIViewController {
  /// The last controller in this controller's presentation chain; a new presentation must start from it.
  var topPresentedViewController: UIViewController {
    var top = self
    while let presented = top.presentedViewController {
      top = presented
    }
    return top
  }
}
