# QA-19 — Modal inert alternatifi, odak dönüşü ve picker sınırı

Taban main 795957ffcaa25242f90a204b6cba92c1ee24599c, tree f36ece14accff3381762958b4b3279045ac9e40c, QA-18 kaynak ZIP SHA256 6b8589ef9daf9df131d3eeb762665d7618670efe9c80518d021de9b313a09a6d. 85/85 kaynak blob doğrulandı. Eski yamalar tekrar uygulanmadı.

## Onarım ve kapsam
- Native inert özelliği varsa önceki değer saklanır. Yoksa mevcut header/main için aria-hidden, pointerEvents ve mevcut odaklanabilir öğelerin tabindex değerleri saklanır, modal boyunca yalıtım sağlanır, kapanırken geri yüklenir. Mevcut click/keyboard/touch korumaları sürer. Dinamik olarak eklenen arka plan öğeleri ve çok eski JavaScript motorları için tam polyfill garantisi değildir.
- Önceki odak öğesi hidden (ata dahil), devre dışı, ayrılmış veya odaklanamaz ise etkin ekran başlığı tabindex=-1 ile odaklanır. İlk GREEN 80/90 idi; CSS nedeniyle hidden düğmenin geometri ölçümü tek başına yeterli değildi. Hidden özniteliği kontrolü eklendi; aynı RED testleri 90/90 geçti. Önceki geçerli odak aynen geri döner. CSS/HTML, motor, kayıt şemaları ve workflow değişmedi.
- Picker SecurityException import/export senaryoları QA-18'de zaten güvenliydi. Kod tükenmesi testinde kullanıcı bildirimi eksikti; yeni çift dilli Toast eklendi. Eski istek kodları tekrar kullanılmaz. Sonraki Activity lineage sınırı fiziksel kabul kapsamındadır.

## Taze regresyon
- Baseline ve aday Node 343/343; JS 11/11. Yeni Chromium RED 40/90 → GREEN 90/90; tam Chromium 818/818 (46+35+70+70+22+90+45+70+80+80+120+90). Beş viewport ve TR/EN; ana oyun kontrol geometrisi aynı. İlk toplu tarayıcı koşusu süre sınırına ve iki grupta hata çıktısına takıldı. Ayrı taze koşularda 46/46 ve 45/45 ve diğer tüm gruplar PASS; tamamlanmış son günlükler saklandı. Kotlin/JVM RED 10/12 → GREEN 12/12. Android API test taklitleriyle gerçek MainActivity.kt derlendi; gerçek SDK, fiziksel cihaz, SAF, eski WebView, TalkBack, TTS ve APK NOT_RUN.

## Test edilmiş aday blob
app/src/main/assets/js/app.js aff3f3407812b361bf077fe26c781a54778dab2e
app/src/main/java/com/uysalayhan/kristalkralligi/MainActivity.kt 18e29022a723ea3951ce677432d4a18b56e770fe
tests/layout-modal-fallback.py 03deda4f7dafcdaa420f9c2475e7c66009c23f82
tests/native-picker-host.py 00e1673c0db377dc6405bea49bb43de185a95e27

## Devam
QA-20: Android SDK/emülatör ve gerçek eski WebView engellerini araştır. Modal açıkken dinamik arka plan değişiklikleri, form girdileri ve odak dönüşü; picker sağlayıcı çıktı akışı hataları ve yaşam döngüsü sınırları için gerçek RED ve yalnız kanıtlı onarım. 343 Node, 818 Chromium, 12 Kotlin/JVM kazanımlarını ve sabit buton koordinatlarını koru. Actions yok, saatlik otomasyon değişmez, yalnız main [skip ci] expected-HEAD force:false ve uzak SHA/tree/parent/blob doğrula. Kullanıcının manuel yüklemesi zorunlu değildir. Tam kaynak ZIP, test kanıtları, devir promptu ve Devam Et butonu ver.
