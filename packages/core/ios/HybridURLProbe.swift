internal import Foundation
internal import NitroModules
internal import UIKit

final class HybridURLProbe: HybridURLProbeSpec {
  static func canOpenURLs(urls: [String]) throws -> any Promise<[Bool]> {
    // canOpenURL answers from the app's Info.plist and LaunchServices: cheap, so all at once.
    let answers = urls.map { link -> Bool in
      guard let url = URL(string: link) else { return false }
      return UIApplication.shared.canOpenURL(url)
    }
    let promise: any Promise<[Bool]> = .pending()
    promise.resolve(result: answers)
    return promise
  }
}
