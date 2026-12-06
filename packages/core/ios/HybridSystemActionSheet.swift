internal import Foundation
internal import NitroModules
internal import UIKit

final class HybridSystemActionSheet: HybridSystemActionSheetSpec {
  static func show(options: SystemSheetOptions) throws -> any Promise<Double> {
    let promise: any Promise<Double> = .pending()
    guard let presenter = TopViewController.find() else {
      promise.reject(error: RuntimeError("No visible view controller can present the action sheet."))
      return promise
    }

    let controller = UIAlertController(title: options.title, message: options.message, preferredStyle: .actionSheet)
    for (index, action) in options.actions.enumerated() {
      controller.addAction(
        UIAlertAction(title: action.title, style: action.destructive ? .destructive : .default) { _ in
          promise.resolve(result: Double(index))
        }
      )
    }
    controller.addAction(
      UIAlertAction(title: options.cancelTitle, style: .cancel) { _ in
        promise.resolve(result: -1)
      }
    )
    // iPad presents the sheet as a popover, which needs an anchor; a tap outside it is a cancel.
    if let popover = controller.popoverPresentationController {
      popover.sourceView = presenter.view
      popover.sourceRect = CGRect(x: presenter.view.bounds.midX, y: presenter.view.bounds.maxY, width: 0, height: 0)
      popover.permittedArrowDirections = []
    }
    presenter.present(controller, animated: true)
    return promise
  }
}

/** The view controller on top of the key window, skipping one that is being dismissed. */
enum TopViewController {
  static func find() -> UIViewController? {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    let scene = scenes.first { $0.activationState == .foregroundActive } ?? scenes.first
    let window = scene?.windows.first { $0.isKeyWindow } ?? scene?.windows.first
    var top = window?.rootViewController
    while let presented = top?.presentedViewController, presented.isBeingDismissed == false {
      top = presented
    }
    return top
  }
}
