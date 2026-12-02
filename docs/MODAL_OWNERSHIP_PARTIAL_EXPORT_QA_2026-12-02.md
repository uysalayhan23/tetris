# QA-21 — Modal öğe sahipliği ve kısmi dosya bildirimi

Taban main e157c1906760b55c60b20b72533ded1e3ebf9314, tree 8f3e7a8771d02bd51b0b331f9d7096e78c352a84. QA-20 tam kaynak ZIP SHA256 53e22834549de2ddbeaceb8439b74d1a43d4118a9d352e8560369f751437dd0a; 89/89 dosya ve bağımsız Git tree eşleşti. Önceki kanıt ZIP SHA256 ve içindeki SHA256SUMS kayıtları doğrulandı. 23 proje belgesinin byte bütünlüğü doğrulandı. Otomasyon aktif, değiştirilmedi.

## Onarım ve kapsam
- Modal kökleri ve odak öğeleri ayrı Map ile izlenir. Mevcut ve yeni header/main kökleri yeniden keşfedilir. Kökler arası hareket tek öğe kaydıyla takip edilir. Ayrılan öğeler ve kökler geri yüklenir; yeniden bağlanınca tekrar yalıtılır. Kapanıştan önce farklı bir tabindex değeri yazılmışsa üzerine eski değer yazılmaz. Native inert yolu korunur. Modern Chromium'da inert eksikliği simüle edildi; gerçek eski WebView ve tam olarak -1 yazılan dış niyet ile yalıtımın kendi -1 değeri ayrımı garanti edilmez.
- Native çıktı başarısızlığında geçerli hedef URI varsa dosyanın eksik olabileceği ve yeni dosyaya tekrar kaydetme gereği TR/EN bildirilir. Otomatik hedef silme yapılmaz; kullanıcı mevcut bir dosyayı seçmiş olabilir. Eksik URI eski hata mesajını korur. Önceki dört sağlayıcı hata testinin tam mesaj eşitliği tek hata mesajı ve başlangıç metni kontrolüne genişletildi; eski hata, sahiplik, stale sonuç ve retry kontrolleri korunur. Bu, fiziksel SAF atomikliği veya TalkBack kabulü değildir.

## Taze doğrulama
- Taban Node 343/343; aday Node 343/343, fail/skip 0. Yeni Chromium RED 70/100, GREEN 100/100. İlk RED fixture kökler arası gidiş-dönüş ile güçlendirildi ve aynı son fixture yeniden RED/GREEN koşuldu. Önceki 13 Chromium harness 908/908; tüm çıkış kodları 0. Toplam 1008/1008. Beş viewport x TR/EN yeni testte ayrılma, yeniden bağlanma, yeni kök, aynı görevde kapanma, sabit ana kontrol geometrisi ve sayfa hatası yokluğu. JS 11/11.
- Kotlin/JVM RED 17/18, GREEN 18/18. Gerçek MainActivity.kt Android API test taklitleriyle çalıştırıldı. Kapanış hatası sonrasında kısmi dosya bildirimi ve hedefin korunması testi eklendi. CSS/HTML, oyun motoru, veri şemaları ve workflow değişmedi.
- Android SDK, Gradle, adb, emülatör ve sdkmanager bulunmadı; JDK 21 mevcut. github.com, dl.google.com ve services.gradle.org DNS çözümlemesi başarısız. JDK17/SDK35/Gradle8.9, gerçek Android/WebView/SAF/TalkBack/TTS ve APK NOT_RUN.

## Test edilmiş aday blob
app/src/main/assets/js/app.js 20a43bf668fc7328651d8a5a782efd3a2fa85319
app/src/main/java/com/uysalayhan/kristalkralligi/MainActivity.kt 165d2ba3eabb0f28a9b9bd3b9b7df4113f34b164
tests/native-picker-host.py 55013a78f4f282cf2c4e4a5972cda4fe64ae715f
tests/layout-modal-ownership.py 4477a5891ce52f4942823a315f3135c074244455

## Devam
QA-22: gerçek Android araç zinciri ve kabul hazırlığı önceliklidir; erişim engeli varsa kanıtını sakla. Gereksiz tekrar yerine somut kullanıcı akışları ve erişilebilirlik/uzun süreli oyun regresyonunda gerçek RED ile doğrulanan hataları onar. 343 Node, 1008 Chromium, 18 Kotlin/JVM, 11 JS ve sabit buton kazanımlarını koru. Actions yok, otomasyon değişmez, yalnız main [skip ci] expected-HEAD force:false; uzak SHA/tree/parent/blob doğrula. Manuel kullanıcı yüklemesini zorunlu kılma. Tam kaynak ZIP, test kanıtları, eksiksiz devir promptu ve Devam Et butonu ver.
