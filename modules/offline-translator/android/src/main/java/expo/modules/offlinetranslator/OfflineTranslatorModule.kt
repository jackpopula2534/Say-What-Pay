package expo.modules.offlinetranslator

import com.google.mlkit.common.model.DownloadConditions
import com.google.mlkit.common.model.RemoteModelManager
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.TranslateRemoteModel
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.TranslatorOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class OfflineTranslatorModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("OfflineTranslator")

    AsyncFunction("getStatus") { sourceLang: String, targetLang: String, promise: Promise ->
      val src = mapLanguage(sourceLang)
      val dst = mapLanguage(targetLang)
      if (src == null || dst == null) {
        promise.resolve("unsupported")
        return@AsyncFunction
      }

      val manager = RemoteModelManager.getInstance()
      val srcModel = TranslateRemoteModel.Builder(src).build()
      val dstModel = TranslateRemoteModel.Builder(dst).build()

      manager.isModelDownloaded(srcModel)
        .addOnSuccessListener { srcOk ->
          if (!srcOk) {
            promise.resolve("supported")
            return@addOnSuccessListener
          }
          manager.isModelDownloaded(dstModel)
            .addOnSuccessListener { dstOk ->
              promise.resolve(if (dstOk) "installed" else "supported")
            }
            .addOnFailureListener {
              promise.resolve("supported")
            }
        }
        .addOnFailureListener {
          promise.resolve("supported")
        }
    }

    AsyncFunction("translate") { text: String, sourceLang: String, targetLang: String, promise: Promise ->
      val trimmed = text.trim()
      if (trimmed.isEmpty()) {
        promise.resolve("")
        return@AsyncFunction
      }

      val src = mapLanguage(sourceLang)
      val dst = mapLanguage(targetLang)
      if (src == null || dst == null) {
        promise.reject("UNSUPPORTED_LANGUAGE", "Language pair not supported", null)
        return@AsyncFunction
      }

      val options = TranslatorOptions.Builder()
        .setSourceLanguage(src)
        .setTargetLanguage(dst)
        .build()
      val client = Translation.getClient(options)
      val conditions = DownloadConditions.Builder().build()

      client.downloadModelIfNeeded(conditions)
        .addOnSuccessListener {
          client.translate(trimmed)
            .addOnSuccessListener { translated ->
              client.close()
              promise.resolve(translated)
            }
            .addOnFailureListener { err ->
              client.close()
              promise.reject("TRANSLATE_FAILED", err.message ?: "Translation failed", err)
            }
        }
        .addOnFailureListener { err ->
          client.close()
          promise.reject("MODEL_DOWNLOAD_FAILED", err.message ?: "Model download failed", err)
        }
    }
  }

  private fun mapLanguage(code: String): String? {
    val lower = code.lowercase()
    return when {
      lower.startsWith("th") -> TranslateLanguage.THAI
      lower.startsWith("zh") -> TranslateLanguage.CHINESE
      lower.startsWith("ja") -> TranslateLanguage.JAPANESE
      lower.startsWith("ko") -> TranslateLanguage.KOREAN
      lower.startsWith("vi") -> TranslateLanguage.VIETNAMESE
      lower.startsWith("en") -> TranslateLanguage.ENGLISH
      else -> null
    }
  }
}
