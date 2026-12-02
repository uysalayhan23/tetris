package com.uysalayhan.kristalkralligi

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import java.nio.charset.StandardCharsets
import java.util.Locale

/** Offline-only Android host for the bundled game. */
class MainActivity : Activity() {
    private lateinit var game: WebView
    private var importCallback: ValueCallback<Array<Uri>>? = null
    private var exportBytes: ByteArray? = null
    @Volatile private var speech: TextToSpeech? = null
    @Volatile private var speechReady = false
    @Volatile private var speechInitialized = false
    @Volatile private var speechRequestId = ""
    @Volatile private var speechPlayback = "idle"
    private val assetBase = "file:///android_asset/"
    // One owned document operation at a time. Request codes are never reused
    // within a saved Activity lineage, including after back/cancel/recreation.
    private var nextPickerRequest = 100
    private var importRequest: Int? = null
    private var exportRequest: Int? = null
    private var destroyed = false
    private fun allocatePickerRequest(): Int? {
        if (nextPickerRequest < 65535) return nextPickerRequest++
        Toast.makeText(this, "Dosya seçme sınırına ulaşıldı / File picker limit reached", Toast.LENGTH_LONG).show()
        return null
    }

    private fun completeImport(request: Int, selected: Array<Uri>?) {
        if (importRequest != request) return
        val callback = importCallback
        importCallback = null
        importRequest = null
        callback?.onReceiveValue(selected)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        // Neither a WebView callback nor uncommitted export bytes survive recreation.
        outState.putInt("nextPickerRequest", nextPickerRequest)
        super.onSaveInstanceState(outState)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        nextPickerRequest = savedInstanceState?.getInt("nextPickerRequest", 100)?.coerceIn(100, 65535) ?: 100
        window.statusBarColor = android.graphics.Color.rgb(21, 32, 56)
        window.navigationBarColor = android.graphics.Color.rgb(21, 32, 56)
        game = WebView(this)
        game.setBackgroundColor(android.graphics.Color.rgb(21, 32, 56))
        setContentView(game)
        game.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            cacheMode = WebSettings.LOAD_NO_CACHE
            allowFileAccess = true // bundled local assets
            allowContentAccess = true // user-selected SAF documents
            allowFileAccessFromFileURLs = false
            allowUniversalAccessFromFileURLs = false
            setSupportMultipleWindows(false)
            mediaPlaybackRequiresUserGesture = true
        }
        game.isVerticalScrollBarEnabled = false
        game.isHorizontalScrollBarEnabled = false
        game.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                !request.url.toString().startsWith(assetBase)

            @Deprecated("Android compatibility")
            override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean =
                !url.startsWith(assetBase)
        }
        game.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                if (filePathCallback == null) return false
                if (destroyed || importRequest != null || exportRequest != null) {
                    filePathCallback.onReceiveValue(null)
                    return true
                }
                val request = allocatePickerRequest()
                if (request == null) {
                    filePathCallback.onReceiveValue(null)
                    return true
                }
                importCallback = filePathCallback
                importRequest = request
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "application/json"
                }
                return try {
                    startActivityForResult(intent, request)
                    true
                } catch (_: ActivityNotFoundException) {
                    completeImport(request, null)
                    true
                } catch (_: SecurityException) {
                    completeImport(request, null)
                    true
                }
            }
        }
        game.addJavascriptInterface(GameBridge(), "AndroidGame")
        // Native Android WebView does not reliably implement speechSynthesis.
        // Use only an already-installed, device-local TTS voice; never download.
        speech = TextToSpeech(this) { status ->
            speechReady = status == TextToSpeech.SUCCESS
            speechInitialized = true
        }
        speech?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(utteranceId: String) {
                // Android engines can dispatch late callbacks after a quick
                // finish. Do not roll a terminal state back to "speaking".
                if (utteranceId == speechRequestId && speechPlayback == "pending") speechPlayback = "speaking"
            }
            override fun onDone(utteranceId: String) {
                // A delayed success callback cannot override a real error.
                if (utteranceId == speechRequestId && speechPlayback != "failed") speechPlayback = "done"
            }
            @Deprecated("Older Android TTS services")
            override fun onError(utteranceId: String) {
                if (utteranceId == speechRequestId) speechPlayback = "failed"
            }
            override fun onError(utteranceId: String, errorCode: Int) {
                if (utteranceId == speechRequestId) speechPlayback = "failed"
            }
        })
        game.loadUrl("${assetBase}index.html")
    }

    inner class GameBridge {
        private fun localVoice(language: String): Voice? {
            if (language != "tr" && language != "en") return null
            val engine = speech ?: return null
            if (!speechReady) return null
            val requested = if (language == "tr") Locale("tr", "TR") else Locale.UK
            return try {
                // Prefer the expected country, but accept a truly installed
                // en-US voice when a phone has no en-GB offline voice.
                val installed = engine.voices?.filter {
                    !it.isNetworkConnectionRequired && it.locale.language == language &&
                        engine.isLanguageAvailable(it.locale) >= TextToSpeech.LANG_AVAILABLE
                }.orEmpty()
                installed.firstOrNull { it.locale == requested } ?: installed.firstOrNull()
            } catch (_: Exception) { null }
        }

        @JavascriptInterface
        fun speechStatus(language: String): String {
            if (language != "tr" && language != "en") return "unavailable"
            if (!speechInitialized) return "loading"
            return if (localVoice(language) != null) "ready" else "unavailable"
        }

        @JavascriptInterface
        fun speechPlaybackStatus(): String = speechPlayback

        @JavascriptInterface
        fun speakWord(language: String, word: String): Boolean {
            if (language != "tr" && language != "en") return false
            if (word.length !in 2..20 || !word.matches(Regex("[A-Za-zÇĞİÖŞÜçğıöşü]+"))) return false
            val engine = speech ?: return false
            if (!speechReady) return false
            val localVoice = localVoice(language) ?: return false
            val requested = if (language == "tr") Locale("tr", "TR") else Locale.UK
            // The WebView JS bridge is on a background thread; TextToSpeech's
            // binder accepts calls here, letting us check both return codes.
            return try {
                val utteranceId = "crystal-word-${System.nanoTime()}"
                speechRequestId = utteranceId
                speechPlayback = "pending"
                val accepted = engine.setVoice(localVoice) == TextToSpeech.SUCCESS &&
                    engine.speak(word.lowercase(requested), TextToSpeech.QUEUE_FLUSH, null, utteranceId) == TextToSpeech.SUCCESS
                if (!accepted) speechPlayback = "failed"
                accepted
            } catch (_: Exception) { speechPlayback = "failed"; false }
        }

        @JavascriptInterface
        fun exportBackup(json: String) {
            requestExport(json, "kristal-kralligi-yedek.json")
        }

        /** Separate SAF document name; the learning file never becomes a campaign backup. */
        @JavascriptInterface
        fun exportWordBackup(json: String) {
            if (json.length > 60_000 || !json.startsWith("{\"format\":\"crystal-word-learning\"")) return
            requestExport(json, "kristal-kralligi-kelimeler-v2.json")
        }

        private fun requestExport(json: String, filename: String) {
            if (json.length > 4_000_000) return
            runOnUiThread {
                if (destroyed || importRequest != null || exportRequest != null) {
                    Toast.makeText(this@MainActivity, "Önce açık dosya seçimini tamamlayın", Toast.LENGTH_SHORT).show()
                    return@runOnUiThread
                }
                val request = allocatePickerRequest() ?: return@runOnUiThread
                exportRequest = request
                exportBytes = json.toByteArray(StandardCharsets.UTF_8)
                val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "application/json"
                    putExtra(Intent.EXTRA_TITLE, filename)
                }
                try { startActivityForResult(intent, request) }
                catch (_: ActivityNotFoundException) {
                    exportRequest = null
                    exportBytes = null
                    Toast.makeText(this@MainActivity, "Dosya seçici bulunamadı", Toast.LENGTH_LONG).show()
                } catch (_: SecurityException) {
                    exportRequest = null
                    exportBytes = null
                    Toast.makeText(this@MainActivity, "Dosya seçici açılamadı", Toast.LENGTH_LONG).show()
                }
            }
        }
    }

    @Deprecated("Framework callback avoids extra dependencies")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (destroyed) return
        if (requestCode == importRequest) {
            val selected = if (resultCode == RESULT_OK && data?.data != null)
                arrayOf(data.data!!) else null
            completeImport(requestCode, selected)
            return
        }
        if (requestCode == exportRequest) {
            val bytes = exportBytes
            exportRequest = null
            exportBytes = null
            if (resultCode == RESULT_OK) {
                try {
                    val destination = data?.data ?: throw IllegalStateException("Missing document URI")
                    if (bytes == null) throw IllegalStateException("Missing export payload")
                    contentResolver.openOutputStream(destination, "wt")?.use { it.write(bytes) }
                        ?: throw IllegalStateException("Output unavailable")
                    Toast.makeText(this, "Yedek kaydedildi", Toast.LENGTH_SHORT).show()
                } catch (_: Exception) {
                    // A provider may have truncated or partially written the selected file.
                    // Do not delete a destination the user may have chosen to overwrite.
                    val message = if (data?.data != null)
                        "Yedek kaydedilemedi. Dosya eksik olabilir; yeni dosyaya tekrar kaydedin. / Backup failed. File may be partial; retry to a new file."
                    else "Yedek kaydedilemedi"
                    Toast.makeText(this, message, Toast.LENGTH_LONG).show()
                }
            }
        }
    }

    @Deprecated("Back navigation delegated to game")
    override fun onBackPressed() {
        if (destroyed) return
        importRequest?.let { completeImport(it, null); return }
        if (exportRequest != null) {
            exportRequest = null
            exportBytes = null
            return
        }
        game.evaluateJavascript("window.gameBack && window.gameBack()", null)
    }

    override fun onDestroy() {
        destroyed = true
        importRequest?.let { completeImport(it, null) }
        exportRequest = null
        exportBytes = null
        speechReady = false
        speechInitialized = false
        speechRequestId = ""
        speechPlayback = "idle"
        speech?.stop()
        speech?.shutdown()
        speech = null
        game.removeJavascriptInterface("AndroidGame")
        game.destroy()
        super.onDestroy()
    }
}
