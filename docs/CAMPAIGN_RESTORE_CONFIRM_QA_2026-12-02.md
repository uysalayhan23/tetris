# QA-16 — Kampanya yedeği açık onay ve iptal

Taban main e6a70df070156a6bc00b5faef1e35b70dd906186, tree 6f4dc26df6ca14c93f3418eb267b9675babd6a16. QA-15 tam kaynak ZIP SHA256 f6709c821c2f5013e5fd127b91ba7ad4f4e471483cd8012f15a2c4454eec1d2c doğrulandı. 76 kaynak dosyası ve bağımsız kök Git tree eşleşti. Eski yamalar tekrar uygulanmadı.

## Onarım ve sınırlar
- Yedek doğrulama saf previewBackup üzerinden yapılır. Dosya seçimi tek başına restore işlemi yapmaz. Normalize edilmiş yedek RAM'de bekler; açık TR/EN onay mevcut kampanya ilerlemesinin değişeceğini ve eski aktif Tetris oyununun sona ereceğini belirtir. İptal, Android back, başka modal ve sonraki doğrudan import çağrısı eski onayı iptal eder. Onay bir kez tüketilir.
- Onay öncesi ve onay anında aktif slotun RAM ve kalıcı halleri ile kampanya okuma erişimi kontrol edilir. Tanınan terminal ödül ve receipt, okunamayan kayıt ve başarısız kampanya yazımı korunur. Başarılı işlem QA-15 generation korumasını sürdürür. Word Rain kayıtları ayrı kalır. Yedek dosya okuma hatasında uyarı ve file input temizliği yapılır.
- Tek yazıcı/senkron Web Storage hata modeli. Asenkron dosya okumalarının sıralama yarışları, eşzamanlı dış yazıcı, ağır depolama arızası ve süreç ölümü için garanti verilmez. Mevcut SRS review anahtarının ayrı dolu fixture ile testi sonraki iş; bu tur öğrenme ilerlemesi ve ustalık anahtarlarını içeren snapshot karşılaştırıldı.

## Taze doğrulama
- Taban 321/321 Node; yeni 11 test RED 0/11, GREEN 11/11. Tam aday 332/332, fail/skip 0. İlk tam koşu 328/332 idi; eski restore senaryolarının yeni onay sözleşmesine uyarlanmasıyla tüm eski kontroller korunarak 332/332 geçti. app-integration.test.cjs ve campaign-restore-generation.test.cjs yalnız explicit confirm adımları eklenerek güncellendi. JS syntax 11/11.
- Önceki Chromium sekiz harness 46 + 35 + 70 + 70 + 22 + 90 + 45 + 70 = 448/448. Genişletilmiş grup birleşik komut süre sınırına takıldığından ayrı taze koşu 90/90. Yeni layout-campaign-restore-confirm.py 80/80, gerçek Chromium file input ve DOM tap, gerçek motor, hata enjekte eden in-memory Web Storage. İlk yeni fixture gereksiz eğitim modalı beklemesi nedeniyle süre sınırına takıldı; düzeltilmiş fixture tüm 80 kontrolü tamamladı. 5 viewport × TR/EN; dosya seçimi, iptal, başarısız yazım, onay ve yeni oyun; ana kontrol koordinatları aynı. Toplam 528/528. CSS/HTML, motor, native, workflow ve içerik aynı. Fiziksel Android/WebView/TalkBack/TTS/SAF/APK NOT_RUN.

## Test edilmiş aday blob
app/src/main/assets/js/app.js c8ef6ab7c596f44e26232587bd11026ec0fd7843
app/src/main/assets/js/progression.js f824518bedcb0549d14a6addc7a4b24a9a6fbe5c
app/src/main/assets/js/i18n.js 96fae11618d9e0bdf37e5e474b55f2dcd5a9b74e
tests/app-integration.test.cjs 239a365c72a7d2885ad7f014b265c3a2440e55dc
tests/campaign-restore-generation.test.cjs e8ff9a6076b371a8e6fe850ba446c9f7c816e8b4
tests/campaign-restore-confirm.test.cjs 854b5e3874e35f4d432521a680a8aa12940a203a
tests/layout-campaign-restore-confirm.py fb054ab0100d27d4837b6b6e2190e495ab6fb6f4

## Taze kanıt SHA256
BASELINE_NODE.log cb1b3834c73f6091a8a4971bc421ffbeeb2c7db539df24f971600f73607468b9
RED.log f0ef9657b52900921d2e27c3f55a4ee6e4934706ef9cc66937a44a5aa95e7050
GREEN.log 3220256a339df559e77cb28921d74778efed0f6395cf25c83cecd4cbcff33079
NODE.log 50e2759f650a4f99d3cc3b89d76e07499af37786835e18dd5acb777b04332249
JS.log 5152e269eda3b7e2625d87fcbf7102e551410447309dee924476f81c632eadf2
layout-browser.log 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
layout-campaign-discard.log d35495f33b245382b539d64c1345c345a4c0b5093b7a6c67d85106e8a99c7c2c
layout-campaign-recovery.log 06302f9baac9bfede9039e778b30d2a98a64d079708bb1603c80fa79c950b5c9
layout-campaign-restore-confirm.log db585eb7ebb0c9fc9804c1c9392fa72f98c7946c667334e7dbe117316791b73f
layout-command-stability.log b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
layout-gravity-browser.log f9a8d08542ce56116ea0d128516b612485d447799a867d6184ad00daa1049312
layout-live-browser.log 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
layout-live-expanded.log d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
layout-secondary-access.log f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904

## Devam
Canlı main ve Automation_73eaa5f4d5748191a198af877865791a önce doğrula. QA-17: asenkron file input sıralaması, eski seçim veya iptal sonrası geç gelen callback, Word Rain ve kampanya modal onay yarışları ve dolu SRS review slotunun bağımsızlığı için gerçek RED/DOM; yalnız kanıtlı onarım. 332 Node ve 528 Chromium kazanımlarını ve sabit ana butonları koru. Actions yok, otomasyon değişmez, yalnız main [skip ci] expected-HEAD force:false, uzak SHA/tree/parent/blob. Fiziksel Android kabulü açık, APK yalnız açık talep. Her tur güncel tam kaynak ZIP, test kanıtları, eksiksiz yeni sohbet devir promptu ve Devam Et butonu.
