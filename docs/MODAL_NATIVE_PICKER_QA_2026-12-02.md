# QA-18 — Modal yalıtımı ve native dosya seçici sahipliği

Taban main 231749898eca660ea4cfcc031eb70435e9190cd0, tree 536681cf62c9674866375d3c1e0973be1f260506. QA-17 tam kaynak ZIP SHA256 9a68c67547807eaa136ed7790c1e62539b942486f31d186fbac91034ce2994a6. Arşiv 82/82 özgün kaynak baytı ve bağımsız Git tree eşleşti. Önceki QA-18 yerel adayının iki uygulama dosyası ve iki yeni testi yeniden onarılmadan teslim için doğrulandı.

## Onarım ve sınırlar
- Modal açılışında önceki odak saklanır, iki dokunma denetleyicisi iptal edilir, modal odaklanır, header/main inert olur ve açıklama aria-describedby ile bağlanır. Modal dışı click engellenir, Tab/Shift+Tab modal düğmelerine sınırlandırılır, Escape gameBack akışını kullanır. Kapatma geçerli/görünür önceki odağa dönmeyi dener; ayarlar eylemi modalı kapatır. Eski WebView inert desteği ve fiziksel TalkBack doğrulanmadı.
- MainActivity tek etkin import veya export sahibi tutar; her işlem artan request code alır. Sayaç Bundle ile Activity yeniden oluşturulmasında taşınır. Callback ve export bytes eski Activity'de temizlenir; eşleşmeyen/geç gelen sonuç işlenmez. Geri, destroy, ActivityNotFoundException ve SecurityException temizleme yolları uygulanır. Kodlar 65535 sınırında tekrar kullanılmaz. Native SAF sağlayıcısı, gerçek Activity yaşam döngüsü ve istek kodu tükenme davranışı fiziksel olarak doğrulanmadı.
- CSS/HTML, motor, kampanya/öğrenme kayıt şeması, 100 bölüm, 11 Ay Tapınağı, Word Rain/SRS ve workflow aynı. Bu tur yeni onarım yapılmadı; mevcut adayın aynısı korunur. GitHub Actions kullanılmaz, saatlik otomasyon değiştirilmez.

## Test kanıtları
- Önceki aday üretim kaydı: Node 343/343; modal Chromium RED 30/120 → GREEN 120/120; Kotlin/JVM RED 1/8 → GREEN 8/8. Bu teslim turunda yeni RED koşusu yapılmadı; mevcut RED kayıtları saklandı.
- Taze tam Node 343/343, fail/skip 0; JS 11/11. Taze 11 Chromium harness: 80+46+70+70+80+35+70+22+90+120+45 = 728/728, bütün exit kodları 0. Beş viewport × iki dil, modal odak/iptal, sentetik click/touch, gerçek klavye olayları ve ana kontrol koordinatlarının eşitliği doğrulandı. Test storage fixture kullanır; fiziksel Android değildir.
- Taze native-picker-host.py 8/8: gerçek MainActivity.kt Kotlin/JVM üzerinde minimal Android API test taklitleri ile derlenir. Yeni/ikinci istek, geri, yeniden oluşturma, çift sonuç, import/export sahipliği, başarısız başlatma, destroy ve normal sonuç denetlenir. Gerçek Android SDK/Gradle build, cihaz/WebView/SAF/TalkBack/TTS/APK NOT_RUN.

## Test edilmiş aday blob
app/src/main/assets/js/app.js bd95da897c9f61c8750bf5817aac1a41fbf19d0e
app/src/main/java/com/uysalayhan/kristalkralligi/MainActivity.kt 6daf6b888664ad618b1c95e2dbbc1526b5282e6a
tests/layout-modal-isolation.py 38d0123b3bd92c7ffbff0719920126ea5cddd54b
tests/native-picker-host.py ba62570c792bb29ef6161cb5481e0ff8a4df572f

## Kanıt SHA256
RED_BROWSER.log c726d03a0128d42b1ea97b0257ba5b1433e77ba84d1b948492c079e03d938cb3
RED_NATIVE.log 58573941442fc186459819a737b5bb8864e21386d5d272316369868b8dfe4be4
FRESH_NODE.log a5e2249b9bb41e5058656823d0915e72004e0ac736b8ae995132de46324e3709
FRESH_NATIVE.log b2c2916bd0af863afe1dca41c93fc15fadbde41cb47e8f90c28906adaad61fbc
FRESH_JS.log 5152e269eda3b7e2625d87fcbf7102e551410447309dee924476f81c632eadf2
FRESH_layout-backup-read-race.log b7158fa18c37ab32addbd5c5d2da8fc1c5f02717694def5e4ca03434452dbf
FRESH_layout-browser.log 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
FRESH_layout-campaign-discard.log d35495f33b245382b539d64c1345c345a4c0b5093b7a6c67d85106e8a99c7c2c
FRESH_layout-campaign-recovery.log 06302f9baac9bfede9039e778b30d2a98a64d079708bb1603c80fa79c950b5c9
FRESH_layout-campaign-restore-confirm.log db585eb7ebb0c9fc9804c1c9392fa72f98c7946c667334e7dbe117316791b73f
FRESH_layout-command-stability.log b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
FRESH_layout-gravity-browser.log f9a8d08542ce56116ea0d128516b612485d447799a867d6184ad00daa1049312
FRESH_layout-live-browser.log 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
FRESH_layout-live-expanded.log d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
FRESH_layout-modal-isolation.log d36943ad101b5c6fa20c8815b97eb0c0974b5f3ca0b2a0dde2d9206ce8156d21
FRESH_layout-secondary-access.log f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904

## Devam
QA-19: modal odak dönüşü, eski Android WebView inert desteği ve native picker SecurityException/istek kodu tükenme sınırları için gerçek RED ve hedefli onarım; gerçek Android SDK/emülatör varsa ayrıca native kabul. 343 Node, 728 Chromium, 8 Kotlin/JVM, sabit kontroller ve veri koruma protokolleri korunmalı. Önce canlı main ve Automation_73eaa5f4d5748191a198af877865791a doğrula. Actions yok, otomasyon değişmez; yalnız main [skip ci] expected-HEAD force:false, uzak SHA/tree/parent/blob doğrula. APK yalnız açık talep. Her tur tam kaynak ZIP, kanıt, eksiksiz yeni sohbet devir promptu ve Devam Et butonu.
