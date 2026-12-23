import ExpoModulesCore
import Foundation
import UIKit

#if canImport(Translation) && canImport(SwiftUI)
import SwiftUI
import Translation
#endif

public class OfflineTranslatorModule: Module {
  public func definition() -> ModuleDefinition {
    Name("OfflineTranslator")

    AsyncFunction("getStatus") { (sourceLang: String, targetLang: String) async -> String in
      #if canImport(Translation)
      if #available(iOS 18.0, *) {
        let source = Locale.Language(identifier: Self.normalizeIdentifier(sourceLang))
        let target = Locale.Language(identifier: Self.normalizeIdentifier(targetLang))
        let status = await LanguageAvailability().status(from: source, to: target)
        switch status {
        case .installed:
          return "installed"
        case .supported:
          return "supported"
        case .unsupported:
          return "unsupported"
        @unknown default:
          return "unsupported"
        }
      }
      #endif
      return "unsupported"
    }

    AsyncFunction("translate") { (text: String, sourceLang: String, targetLang: String) async throws -> String in
      let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
      if trimmed.isEmpty {
        return ""
      }

      #if canImport(Translation) && canImport(SwiftUI)
      if #available(iOS 18.0, *) {
        let source = Locale.Language(identifier: Self.normalizeIdentifier(sourceLang))
        let target = Locale.Language(identifier: Self.normalizeIdentifier(targetLang))
        let status = await LanguageAvailability().status(from: source, to: target)

        switch status {
        case .installed:
          if #available(iOS 26.0, *) {
            let session = TranslationSession(installedSource: source, target: target)
            let response = try await session.translate(trimmed)
            return response.targetText
          } else {
            // Fall back to system prompt method for iOS 18-25
            return try await Self.translateWithSystemPrompt(text: trimmed, source: source, target: target)
          }

        case .supported:
          return try await Self.translateWithSystemPrompt(text: trimmed, source: source, target: target)

        case .unsupported:
          throw NSError(
            domain: "OfflineTranslator",
            code: 400,
            userInfo: [NSLocalizedDescriptionKey: "UNSUPPORTED_LANGUAGE"]
          )

        @unknown default:
          throw NSError(
            domain: "OfflineTranslator",
            code: 400,
            userInfo: [NSLocalizedDescriptionKey: "UNSUPPORTED_LANGUAGE"]
          )
        }
      }
      #endif

      throw NSError(
        domain: "OfflineTranslator",
        code: 501,
        userInfo: [NSLocalizedDescriptionKey: "UNSUPPORTED_OS"]
      )
    }
  }

  private static func normalizeIdentifier(_ code: String) -> String {
    let lower = code.lowercased()
    if lower.hasPrefix("zh") {
      return "zh-Hans"
    }
    if lower.hasPrefix("ja") {
      return "ja"
    }
    if lower.hasPrefix("ko") {
      return "ko"
    }
    if lower.hasPrefix("vi") {
      return "vi"
    }
    if lower.hasPrefix("th") {
      return "th"
    }
    return code
  }

  #if canImport(Translation) && canImport(SwiftUI)
  @available(iOS 18.0, *)
  @MainActor
  private static func translateWithSystemPrompt(
    text: String,
    source: Locale.Language,
    target: Locale.Language
  ) async throws -> String {
    guard let host = Self.topViewController() else {
      throw NSError(
        domain: "OfflineTranslator",
        code: 500,
        userInfo: [NSLocalizedDescriptionKey: "NO_VIEW_CONTROLLER"]
      )
    }

    return try await withCheckedThrowingContinuation { continuation in
      var settled = false
      var controller: UIHostingController<TranslationRunnerView>?

      let finish: (Result<String, Error>) -> Void = { result in
        guard !settled else { return }
        settled = true
        DispatchQueue.main.async {
          controller?.dismiss(animated: false) {
            controller = nil
            continuation.resume(with: result)
          }
        }
      }

      let runner = TranslationRunnerView(
        text: text,
        source: source,
        target: target,
        onComplete: finish
      )
      let hosting = UIHostingController(rootView: runner)
      hosting.modalPresentationStyle = .overCurrentContext
      hosting.view.backgroundColor = .clear
      controller = hosting
      host.present(hosting, animated: false)
    }
  }

  @MainActor
  private static func topViewController() -> UIViewController? {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    let window = scenes.flatMap { $0.windows }.first { $0.isKeyWindow } ?? scenes.first?.windows.first
    var current = window?.rootViewController
    while let presented = current?.presentedViewController {
      current = presented
    }
    return current
  }
  #endif
}

#if canImport(Translation) && canImport(SwiftUI)
@available(iOS 18.0, *)
private struct TranslationRunnerView: View {
  let text: String
  let source: Locale.Language
  let target: Locale.Language
  let onComplete: (Result<String, Error>) -> Void

  @State private var configuration: TranslationSession.Configuration?

  var body: some View {
    Color.clear
      .frame(width: 1, height: 1)
      .onAppear {
        configuration = TranslationSession.Configuration(source: source, target: target)
      }
      .translationTask(configuration) { session in
        do {
          try await session.prepareTranslation()
          let response = try await session.translate(text)
          onComplete(.success(response.targetText))
        } catch {
          onComplete(.failure(error))
        }
      }
  }
}
#endif
