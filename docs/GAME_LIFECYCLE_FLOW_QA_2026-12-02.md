# QA-22 — Oyun yaşam döngüsü ve terminal geri dönüşü

Taban main d1522a9742f473e5563db29ba9642d5ec2c635b0, tree 6802d116483a472ec7b943cfbf540a232ebc40f3. QA-21 tam kaynak ZIP SHA256 3a32c5add8002484c8346c90a1347164ce39051d70e9c804a0d620c6a091c244; 91/91 kaynak dosyası ve yerel Git write-tree uzak tree ile eşleşti. Önceki kanıt ZIP SHA256 54fdb72771827d0d53c7cb645041c29aa9b2a898105f511ce3af59853dcddf29 eşleşti. Otomasyon aktif, ayarlarına dokunulmadı.

## Onarım
- visibilitychange zaman tabanını sıfırlar. Gizli belge frame çalıştırsa bile Tetris/Word Rain motoru ilerlemez; kayıt retry sürer. İlk görünür frame gizli süreyi yüklemez. Normal ders ve gerçek dolu SRS review checkpoint'i gizli frame boyunca korunur. Mevcut modal arka plan geçişiyle değiştirilmez. Açık modal yoksa kampanya normal pause davranışını korur.
- Android gameBack/Escape terminal kampanyada home, Ay Tapınağı'nda quests ekranına yönlendirir. Bekleyen terminal ödül home üzerinden tekrar denenebilir; gerçek win/loss ve Ay Tapınağı sonuçları test edildi. Normal paused kampanya devamında checkpoint kaydedilir. Aktif kampanya ve bağımsız öğrenme verisi değişmeden korunur; bitmiş tahtanın yeniden açılması önlenir.
- Yeni 8 Node testi ve 90 Chromium kontrolü; eski testler değişmedi. CSS/HTML, motor, native kaynak, kayıt şeması ve workflow değişmedi. Yeni testler kontrollü görünürlük/RAF ve Web Storage taklitleriyle gerçek motor/DOM kullanır. Fiziksel Android yaşam döngüsü veya uzun süreli cihaz testi değildir. Oyun dışı arka plan sesinin otomatik yeniden başlatılması bu turda değiştirilmedi.

## Gerçek test sonuçları
- Temel Node 343/343. Son 8 hedefli test aynı fixture ile RED 1/8 → GREEN 8/8; tam aday Node 351/351, 0 fail/skip. Ay Tapınağı senaryosu son hedefli koşudan önce eklendi. Önceki 5 ve 7 testlik ara koşular son 8 testlik koşuyla değiştirildi.
- Yeni Chromium RED 50/90, GREEN 90/90. Taze tam Chromium 1098/1098, 15 harness, tüm çıkış kodları 0 (80+46+70+70+80+35+70+90+22+90+90+90+120+100+45). Beş viewport × TR/EN yeni testte hata modalı, gerçek bölüm kazanımı, Escape, ikinci oyun, görünmez ders ve yeniden görünür frame; ana kontrol geometrileri eşit. JS 11/11.
- Kotlin/JVM 18/18, gerçek MainActivity.kt Android API test taklitleriyle; native kaynak ve test değişmedi.

## Android kabul hazırlığı
JDK21 mevcut. JDK17, Android SDK35, Gradle8.9, adb, sdkmanager ve emülatör bu ortamda bulunmadı; dl.google.com, services.gradle.org ve github.com DNS çözümlemesi başarısız. Güvenilir araç zinciri kurulamıyor. Android build/cihaz/WebView/SAF/TalkBack/TTS/APK NOT_RUN. ANDROID_BUILD.md içinde ayrı gerçek kabul kapıları belirlendi; Android build başlatılmadı, APK üretilmedi. GitHub API ile teslim. Kullanıcının manuel işlemine bağımlılık yok.

## Test edilmiş aday blob
app/src/main/assets/js/app.js 94cdea6f660e74516252a651c2aba7d90b4c57d2
tests/app-lifecycle-flow.test.cjs 1a3b86a2fd5b93ae63ba29c20639b82b5cd49ac2
tests/layout-lifecycle-flow.py d278f698ec455f814a1b294e4e84801acafd60f6

## Devam
QA-23: gerçek Android araç zinciri/kabul engelini araştır; engel varsa gerçek uzun süreli kullanıcı akışları, kayıt-yeniden açılış ve SRS gün değişimi için test-first çalış. 351 Node, 1098 Chromium, 18 Kotlin/JVM, 11 JS ve sabit butonları koru. Yalnız kanıtlı onarım; Actions, branch, PR, force-push yok. Otomasyon değişmez; main [skip ci] expected-HEAD force:false, uzak SHA/tree/parent/blob doğrula. Manuel kullanıcı işlemi zorunlu değil. Tam kaynak ZIP, test kanıtları, devir promptu ve Devam Et butonu.

## Kanıt SHA256

50a588d779548bb68a00aec67792a62e58a6488d741c983205a03a673a3fb8f1  ANDROID_ENV.log
21b048b7297b72019647d831bb3ef60263546738ae44d6ae17997bf4a74f80fd  BASELINE_NODE.log
809309d4dc24ace35ba05c70abb290b3eb5e5ca48aa57642a93199fa1501d277  RED.log
a8cc96768af90b1218a1d3bb823f680ae50065bc34d823cd2b21bc9553836cd1  GREEN.log
eccd9bc6cb1be0ad7bf808b8e7adb42ac8b8a00581ef52ba0324079e5c941be3  RED_BROWSER.log
a51c367bde3e948210777145f3d60a02fbad277ebdea67528d512e104a993be9  layout-lifecycle-flow.log
9eb9410e907897277f9c6b3a1e83f43f3843cb09bb4c6cfaef291e806e553f91  NODE.log
3261514bdba383376ca72d937908ca46e687131e5210a62694bdc702ef54b973  NATIVE.log
5152e269eda3b7e2625d87fcbf7102e551410447309dee924476f81c632eadf2  JS.log
