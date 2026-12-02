"""Compile the real MainActivity with minimal Android API test doubles.
This is a JVM callback/ownership test, NOT Android SDK/SAF/device acceptance.
"""
import os, pathlib, subprocess, tempfile, sys
root=pathlib.Path(__file__).resolve().parents[1]
source=root/'app/src/main/java/com/uysalayhan/kristalkralligi/MainActivity.kt'
files={
'Bundle.kt':'''package android.os
class Bundle { private val ints=mutableMapOf<String,Int>(); fun putInt(key:String,value:Int){ints[key]=value}; fun getInt(key:String,default:Int)=ints[key]?:default }
''',
'Uri.kt':'''package android.net
data class Uri(val value:String) { override fun toString()=value; companion object { fun parse(s:String)=Uri(s) } }
''',
'Content.kt':'''package android.content
import android.net.Uri
import java.io.ByteArrayOutputStream
class ActivityNotFoundException:RuntimeException()
class Intent(val action:String) { var data:Uri?=null; var type:String?=null; fun addCategory(s:String){}; fun putExtra(k:String,v:String){}; companion object { const val ACTION_OPEN_DOCUMENT="open";const val ACTION_CREATE_DOCUMENT="create";const val CATEGORY_OPENABLE="openable";const val EXTRA_TITLE="title" } }
class ContentResolver { val writes=mutableListOf<ByteArrayOutputStream>(); var fault=""; fun openOutputStream(uri:Uri,mode:String):ByteArrayOutputStream? { if(fault=="null")return null;if(fault=="open")throw SecurityException();return object:ByteArrayOutputStream(){override fun write(b:ByteArray,off:Int,len:Int){if(fault=="write")throw java.io.IOException("write");super.write(b,off,len)};override fun close(){if(fault=="close")throw java.io.IOException("close");super.close()}}.also{writes.add(it)} } }
''',
'Activity.kt':'''package android.app
import android.content.*
import android.os.Bundle
import android.webkit.WebView
class Window {var statusBarColor=0;var navigationBarColor=0}
open class Activity { val window=Window();val contentResolver=ContentResolver();lateinit var view:WebView;val launched=mutableListOf<Pair<Intent,Int>>();var failLaunch=false;var denyLaunch=false
 open fun onCreate(savedInstanceState:Bundle?){};open fun onSaveInstanceState(outState:Bundle){};open fun onActivityResult(requestCode:Int,resultCode:Int,data:Intent?){};open fun onBackPressed(){};open fun onDestroy(){}
 fun setContentView(w:WebView){view=w};fun runOnUiThread(block:()->Unit){block()};fun startActivityForResult(i:Intent,r:Int){if(denyLaunch)throw SecurityException();if(failLaunch)throw ActivityNotFoundException();launched.add(i to r)}
 companion object {const val RESULT_OK=-1;const val RESULT_CANCELED=0}
}
''',
'Color.kt':'''package android.graphics
object Color {fun rgb(r:Int,g:Int,b:Int)=0}
''',
'Web.kt':'''package android.webkit
import android.app.Activity
import android.net.Uri
annotation class JavascriptInterface
fun interface ValueCallback<T>{fun onReceiveValue(value:T?)}
open class WebResourceRequest(val url:Uri)
open class WebViewClient {open fun shouldOverrideUrlLoading(view:WebView,request:WebResourceRequest)=false;open fun shouldOverrideUrlLoading(view:WebView,url:String)=false}
open class WebChromeClient { class FileChooserParams;open fun onShowFileChooser(webView:WebView?,filePathCallback:ValueCallback<Array<Uri>>?,fileChooserParams:FileChooserParams?)=false }
class WebSettings {var javaScriptEnabled=false;var domStorageEnabled=false;var cacheMode=0;var allowFileAccess=false;var allowContentAccess=false;var allowFileAccessFromFileURLs=false;var allowUniversalAccessFromFileURLs=false;var mediaPlaybackRequiresUserGesture=false;fun setSupportMultipleWindows(b:Boolean){};companion object{const val LOAD_NO_CACHE=0}}
class WebView(activity:Activity){ val settings=WebSettings();var isVerticalScrollBarEnabled=false;var isHorizontalScrollBarEnabled=false;lateinit var webViewClient:WebViewClient;lateinit var webChromeClient:WebChromeClient;val bridges=mutableMapOf<String,Any>();val js=mutableListOf<String>();fun setBackgroundColor(c:Int){};fun addJavascriptInterface(b:Any,n:String){bridges[n]=b};fun removeJavascriptInterface(n:String){bridges.remove(n)};fun loadUrl(s:String){};fun evaluateJavascript(s:String,callback:Any?){js.add(s)};fun destroy(){} }
''',
'TTS.kt':'''package android.speech.tts
import android.app.Activity
import java.util.Locale
class Voice(val locale:Locale,val isNetworkConnectionRequired:Boolean)
abstract class UtteranceProgressListener {abstract fun onStart(utteranceId:String);abstract fun onDone(utteranceId:String);abstract fun onError(utteranceId:String);open fun onError(utteranceId:String,errorCode:Int){}}
class TextToSpeech(a:Activity,listener:(Int)->Unit){init{listener(SUCCESS)};val voices:Set<Voice>?=emptySet();fun setOnUtteranceProgressListener(l:UtteranceProgressListener){};fun isLanguageAvailable(l:Locale)=0;fun setVoice(v:Voice)=SUCCESS;fun speak(s:String,q:Int,p:Any?,id:String)=SUCCESS;fun stop()=SUCCESS;fun shutdown(){};companion object{const val SUCCESS=0;const val LANG_AVAILABLE=0;const val QUEUE_FLUSH=0}}
''',
'Toast.kt':'''package android.widget
import android.app.Activity
class Toast{fun show(){};companion object{const val LENGTH_SHORT=0;const val LENGTH_LONG=1;val messages=mutableListOf<String>();fun makeText(a:Activity,t:String,d:Int)=Toast().also{messages.add(t)}}}
''',
'PickerTest.kt':'''package com.uysalayhan.kristalkralligi
import android.app.Activity
import android.os.Bundle
import android.content.Intent
import android.net.Uri
import android.webkit.ValueCallback
import kotlin.system.exitProcess
fun host(state:Bundle?=null)=MainActivity().also{it.onCreate(state)}
fun select(h:MainActivity,results:MutableList<String?>)=h.view.webChromeClient.onShowFileChooser(h.view,ValueCallback<Array<Uri>>{results.add(it?.singleOrNull()?.value)},null)
fun deliver(h:MainActivity,code:Int,value:String?)=h.onActivityResult(code,if(value==null)Activity.RESULT_CANCELED else Activity.RESULT_OK,Intent("result").apply{data=value?.let{Uri.parse(it)}})
fun export(h:MainActivity,json:String="{}")=(h.view.bridges["AndroidGame"] as MainActivity.GameBridge).exportBackup(json)
fun main(){var passed=0;var total=0;fun checkCase(name:String,block:()->Unit){total++;try{block();println("PASS $name");passed++}catch(e:Throwable){println("FAIL $name: $e")}}
 checkCase("second picker cannot replace first callback") {val h=host();val a=mutableListOf<String?>();val b=mutableListOf<String?>();check(select(h,a));val code=h.launched.last().second;check(select(h,b));check(h.launched.size==1);check(b==listOf(null));check(a.isEmpty());deliver(h,code,"first");check(a==listOf("first"));deliver(h,code,"duplicate");check(a.size==1)}
 checkCase("host back cancels owned picker and stale result is ignored") {val h=host();val a=mutableListOf<String?>();val b=mutableListOf<String?>();select(h,a);val old=h.launched.last().second;h.onBackPressed();check(a==listOf(null));select(h,b);val fresh=h.launched.last().second;check(old!=fresh);deliver(h,old,"stale");check(b.isEmpty());deliver(h,fresh,"new");check(b==listOf("new"))}
 checkCase("recreated Activity never forwards old result to new callback") {val h=host();val a=mutableListOf<String?>();select(h,a);val old=h.launched.last().second;val state=Bundle();h.onSaveInstanceState(state);h.onDestroy();check(a==listOf(null));val n=host(state);val b=mutableListOf<String?>();select(n,b);val fresh=n.launched.last().second;check(old!=fresh);deliver(n,old,"old");check(b.isEmpty());deliver(n,fresh,"new");check(b==listOf("new"))}
 checkCase("export and import have exclusive ownership") {val h=host();val a=mutableListOf<String?>();select(h,a);val code=h.launched.last().second;export(h);check(h.launched.size==1);deliver(h,code,null);check(a==listOf(null));export(h,"second");val e=h.launched.last().second;val b=mutableListOf<String?>();select(h,b);check(h.launched.size==2);check(b==listOf(null));deliver(h,e,"dest");check(h.contentResolver.writes.single().toString()=="second")}
 checkCase("old export result cannot write new payload") {val h=host();export(h,"old");val old=h.launched.last().second;val state=Bundle();h.onSaveInstanceState(state);h.onDestroy();val n=host(state);export(n,"fresh");val fresh=n.launched.last().second;check(old!=fresh);deliver(n,old,"old destination");check(n.contentResolver.writes.isEmpty());deliver(n,fresh,"new destination");check(n.contentResolver.writes.single().toString()=="fresh")}
 checkCase("failed launch consumes callback once and reports handled") {val h=host();h.failLaunch=true;val a=mutableListOf<String?>();check(select(h,a));check(a==listOf(null));h.onDestroy();check(a.size==1)}
 checkCase("normal result and normal JS back still work") {val h=host();val a=mutableListOf<String?>();select(h,a);deliver(h,h.launched.last().second,"valid");check(a==listOf("valid"));h.onBackPressed();check(h.view.js.last().contains("gameBack"))}
 checkCase("destroyed Activity ignores late export") {val h=host();export(h,"old");val old=h.launched.last().second;h.onDestroy();deliver(h,old,"dest");check(h.contentResolver.writes.isEmpty())}
 checkCase("SecurityException import cancels exactly once and allows retry") {val h=host();h.denyLaunch=true;val a=mutableListOf<String?>();check(select(h,a));check(a==listOf(null));h.denyLaunch=false;val b=mutableListOf<String?>();select(h,b);deliver(h,h.launched.last().second,"ok");check(b==listOf("ok"));check(a.size==1)}
 checkCase("SecurityException export releases owner and payload") {val h=host();h.denyLaunch=true;export(h,"denied");check(h.launched.isEmpty());h.denyLaunch=false;export(h,"fresh");deliver(h,h.launched.last().second,"dest");check(h.contentResolver.writes.single().toString()=="fresh")}
 checkCase("exhausted import declines without code reuse and reports failure") {val state=Bundle();state.putInt("nextPickerRequest",65534);val h=host(state);val a=mutableListOf<String?>();select(h,a);check(h.launched.last().second==65534);deliver(h,65534,null);val count=android.widget.Toast.messages.size;val b=mutableListOf<String?>();check(select(h,b));check(b==listOf(null));check(h.launched.size==1);check(android.widget.Toast.messages.size>count)}
 checkCase("exhausted export reports failure after recreation and never writes") {val state=Bundle();state.putInt("nextPickerRequest",65535);val h=host(state);val count=android.widget.Toast.messages.size;export(h,"blocked");check(h.launched.isEmpty());deliver(h,65534,"stale");check(h.contentResolver.writes.isEmpty());check(android.widget.Toast.messages.size>count)}
 for(fault in listOf("null","open","write","close"))checkCase("provider $fault failure releases owner and never reports success") {val h=host();h.contentResolver.fault=fault;export(h,"failed");val old=h.launched.last().second;val count=android.widget.Toast.messages.size;deliver(h,old,"dest");check(android.widget.Toast.messages.drop(count).single().startsWith("Yedek kaydedilemedi"));h.contentResolver.fault="";export(h,"fresh");val fresh=h.launched.last().second;deliver(h,old,"stale");deliver(h,fresh,"new");check(h.contentResolver.writes.last().toString()=="fresh")}
 checkCase("RESULT_OK without URI reports export failure and allows retry") {val h=host();export(h);val code=h.launched.last().second;val count=android.widget.Toast.messages.size;h.onActivityResult(code,Activity.RESULT_OK,null);check(android.widget.Toast.messages.drop(count)==listOf("Yedek kaydedilemedi"));check(h.contentResolver.writes.isEmpty());export(h,"fresh");deliver(h,h.launched.last().second,"dest");check(h.contentResolver.writes.single().toString()=="fresh")}
 checkCase("partial write risk is explicitly disclosed without deleting destination") {val h=host();h.contentResolver.fault="close";export(h,"possibly partial");val count=android.widget.Toast.messages.size;deliver(h,h.launched.last().second,"dest");val msg=android.widget.Toast.messages.drop(count).single();check(msg.contains("eksik")&&msg.contains("partial"));check(h.contentResolver.writes.single().toString()=="possibly partial")}
 println("$passed/$total passed");exitProcess(if(passed==total)0 else 1)
}
'''}
with tempfile.TemporaryDirectory() as tmp:
    d=pathlib.Path(tmp)
    for name,body in files.items():(d/name).write_text(body)
    jar=d/'picker.jar'
    subprocess.run([os.environ.get('KOTLINC','kotlinc'),'-nowarn',str(source),*[str(d/n) for n in files],'-include-runtime','-d',str(jar)],check=True)
    sys.exit(subprocess.run(['java','-jar',str(jar)]).returncode)
