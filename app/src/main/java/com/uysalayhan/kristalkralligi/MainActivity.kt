package com.uysalayhan.kristalkralligi

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.speech.tts.TextToSpeech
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
    private val assetBase = "file:///android_asset/"
    private val importRequest = 41
    private val exportRequest = 42

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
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
                importCallback?.onReceiveValue(null)
                importCallback = filePathCallback
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "application/json"
                }
                return try {
                    startActivityForResult(intent, importRequest)
                    true
                } catch (_: ActivityNotFoundException) {
                    importCallback?.onReceiveValue(null)
                    importCallback = null
                    false
                }
            }
        }
        game.addJavascriptInterface(GameBridge(), "AndroidGame")
        // Native Android WebView does not reliably implement speechSynthesis.
        // Use only an already-installed, device-local TTS voice; never download.
        speech = TextToSpeech(this) { status -> speechReady = status == TextToSpeech.SUCCESS }
        game.loadUrl("${assetBase}index.html")
    }

    inner class GameBridge {
        @JavascriptInterface
        fun speakWord(language: String, word: String): Boolean {
            if (language != "tr" && language != "en") return false
            if (word.length !in 2..20 || !word.matches(Regex("[A-Za-zÇĞİÖŞÜçğıöşü]+"))) return false
            val engine = speech ?: return false
            if (!speechReady) return false
            val requested = if (language == "tr") Locale("tr", "TR") else Locale.UK
            val localVoice = try {
                if (engine.isLanguageAvailable(requested) < TextToSpeech.LANG_AVAILABLE) return false
                engine.voices?.firstOrNull {
                    !it.isNetworkConnectionRequired && it.locale.language == language
                } ?: return false
            } catch (_: Exception) { return false }
            runOnUiThread {
                try {
                    engine.voice = localVoice
                    engine.speak(word.lowercase(requested), TextToSpeech.QUEUE_FLUSH, null, "crystal-word")
                } catch (_: Exception) { /* Never block the learning screen. */ }
            }
            return true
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
                if (exportBytes != null) {
                    Toast.makeText(this@MainActivity, "Önce açık dosya seçimini tamamlayın", Toast.LENGTH_SHORT).show()
                    return@runOnUiThread
                }
                exportBytes = json.toByteArray(StandardCharsets.UTF_8)
                val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "application/json"
                    putExtra(Intent.EXTRA_TITLE, filename)
                }
                try { startActivityForResult(intent, exportRequest) }
                catch (_: ActivityNotFoundException) {
                    exportBytes = null
                    Toast.makeText(this@MainActivity, "Dosya seçici bulunamadı", Toast.LENGTH_LONG).show()
                }
            }
        }
    }

    @Deprecated("Framework callback avoids extra dependencies")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == importRequest) {
            val selected = if (resultCode == RESULT_OK && data?.data != null)
                arrayOf(data.data!!) else null
            importCallback?.onReceiveValue(selected)
            importCallback = null
        }
        if (requestCode == exportRequest) {
            val bytes = exportBytes
            exportBytes = null
            if (resultCode == RESULT_OK && data?.data != null && bytes != null) {
                try {
                    contentResolver.openOutputStream(data.data!!, "wt")?.use { it.write(bytes) }
                        ?: throw IllegalStateException("Output unavailable")
                    Toast.makeText(this, "Yedek kaydedildi", Toast.LENGTH_SHORT).show()
                } catch (_: Exception) {
                    Toast.makeText(this, "Yedek kaydedilemedi", Toast.LENGTH_LONG).show()
                }
            }
        }
    }

    @Deprecated("Back navigation delegated to game")
    override fun onBackPressed() {
        game.evaluateJavascript("window.gameBack && window.gameBack()", null)
    }

    override fun onDestroy() {
        importCallback?.onReceiveValue(null)
        speechReady = false
        speech?.stop()
        speech?.shutdown()
        speech = null
        game.removeJavascriptInterface("AndroidGame")
        game.destroy()
        super.onDestroy()
    }
}
