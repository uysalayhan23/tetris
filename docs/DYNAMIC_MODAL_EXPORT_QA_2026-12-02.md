# QA-20 — Dinamik modal yalıtımı ve native çıktı sonucu

Taban main 6460b074cfae1e9378ceeec3f95154a667823b4b, tree 2c6d0e89998170c0da938882d960cdbebd17ddb2. QA-19 kaynak ZIP SHA256 894689cd327f30292ee428eacbd98f368d00a1e2aeb6cc815b7ad9a909fa50b6; 87/87 yerel dosya arşivle byte düzeyinde ve bağımsız tree canlı main ile eşleşti. Otomasyon aktif, değiştirilmedi.

## Onarım
- Inert yokken mevcut header/main altındaki dinamik öğeler ve tabindex/href/contenteditable değişiklikleri MutationObserver ile izlenir. Modal sırasında yeni odaklanabilir öğelerin tabindex değeri -1 olur; kapanınca son gözlenen niyet ve önceki kök özellikleri geri yüklenir, observer kapatılır. Native inert yolu korunur.
- Modal açıkken ayar checkbox/dil/görünüm change olayları reddedilir. Kalıcı kampanya ayarları, dil ve görünüm önceki değerlerine döner. File input yarış koruması değiştirilmedi.
- Native export RESULT_OK ile eksik URI veya payload durumunda hata bildirir. Sahiplik önce tüketilir; başarısız işlem eski isteği canlandırmaz. Sağlayıcının null/throw/write/close hatası senaryoları zaten PASS; yeni testlerle kalıcı koruma altına alındı.

## Taze doğrulama
- Taban Node 343/343; aday Node 343/343. Yeni Chromium RED 50/90, GREEN 90/90. Tam Chromium 908/908 (80+46+70+70+80+35+70+22+90+90+90+120+45), tüm çıkış kodları 0. Yeni test beş viewport × TR/EN; dinamik input/link, tabindex güncellemesi, ayar kaydı engeli, dil/odak geri dönüşü, gözlemci kapanması, ana kontrol geometrisi ve JS hataları. Ölçülen koordinat kayması 0 px. JS 11/11.
- Kotlin/JVM gerçek MainActivity.kt ve Android API test taklitleri: RED 16/17, GREEN 17/17. Eski 12 ve 5 yeni test; null/throw/write/close hatası ve RESULT_OK eksik URI, hata bildirimi, yeni istek ve stale result reddi. Eski test kontrolleri korundu.
- Android SDK, Gradle, adb ve emülatör bu ortamda bulunmadı. JDK 21 mevcut; JDK 17/SDK35/Gradle8.9 kabulü NOT_RUN. github.com, dl.google.com ve services.gradle.org DNS çözümlemesi başarısız; GitHub API kullanıldı. Gerçek eski Android WebView, SAF, TalkBack, TTS, fiziksel cihaz ve APK NOT_RUN.

## Test edilmiş aday blob
app/src/main/assets/js/app.js be0b41bd423f8a9deb8cf0324acca6a26b2bd17c
app/src/main/java/com/uysalayhan/kristalkralligi/MainActivity.kt fa1ed0010c44c33513df1d4c58dc652047ce613e
tests/layout-modal-dynamic.py 59157acfc2df181723670b5b513131ffe296eaa5
tests/native-picker-host.py 6863e98a8ad68faec9ccffee3f262db802171922

## Sınırlar ve devam
Modern Chromium'da inert kaldırılması gerçek eski WebView kabulü değildir. MutationObserver mevcut kökler ve gözlenen değişiklikler için çalışır; kök değişimi, taşınan öğeler, aynı görevde kapanma ve son gözlemden önceki değişiklikler ayrıca incelenmeli. SAF write/close hatası kısmi dosya bırakabilir; atomik dosya garantisi yok. CSS/HTML, motor, kayıt şemaları, içerik, workflow değişmedi. QA-21: dinamik modal kökleri/taşınan öğeler, aynı görevde kapanma, odak/ayar doğruluğu ve native kısmi çıktı bildirimi için gerçek RED ve yalnız kanıtlı onarım; gerçek Android SDK engelini ayrıca araştır. 343 Node, 908 Chromium, 17 Kotlin/JVM, 11 JS kazanımlarını koru. Ana butonlar sabit. Actions yok, otomasyon değişmez, yalnız main [skip ci] expected-HEAD force:false ve uzak SHA/tree/parent/blob doğrula. Kullanıcı manuel yüklemesi zorunlu değil. Tam kaynak ZIP, test kanıtları, eksiksiz devir promptu ve Devam Et butonu ver.
