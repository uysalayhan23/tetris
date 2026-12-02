# Sabit oyun kontrolleri — QA-7 (2 Aralık 2026)

## Kabul kuralı
Tetris ve Kelime Yağmuru birincil oyun kontrol butonlarının viewport koordinatları, aynı ekran boyutu ve aynı oyun ekranı içinde içerik, puan, açıklama, ipucu, bomba, dil, kademe, basma ve sayfa kaydırma nedeniyle değişmemeli. İkincil eylemler durum değişiminde ayrılmış hücrelerini korumalı; kullanıcının bilinçli sayfa kaydırması ikincil eylemleri kaydırabilir. Klavye odağı sabit ray arkasında kalmamalı; açıklama odaklı ok/boşluk tuşları oyunu yanlışlıkla yönetmemeli. Bu kabul, ölçülen senaryolara aittir; fiziksel Android veya bütün olası ekran koşulları için garanti değildir.

## Kaynak ve bütünlük
- Taban main 2eaf241542ce9e080ed60427e11f8d6ce480baaf, tree 327b8566b541d1bc7f1fe81a0fe24f0b72c57fcf, parent 96de24643ec03e0c9398052f8cba75ee7c683bd5.
- QA-6 ZIP SHA256 045873305dd7374a8de5c6030b4276ae3d7ca28fb690f983ee2bc124479a8c95 doğrulandı.
- Git DNS engeli devam etti. 44/51 özgün blob (14/14 Node dosyası dahil) yerel baytları üzerinden; kalan 7 proje belgesi GitHub fetch_file ile gelen UTF-8 baytlar üzerinden bağımsız Git SHA1 hesaplanarak doğrulandı. Yedi belge yerel diske aktarılmadı; GitHub üzerinde özgün içerik korunur. 51 hash/mode/path ile yerelde Git index ve write-tree --missing-ok yeniden oluşturuldu: 327b8566b541d1bc7f1fe81a0fe24f0b72c57fcf. Bu gerçek tam clone/çalışma ağacı değildir.
- Son eksik tests/word-rain.test.cjs 71799 bayt, blob 85918c9db32f6c21c83cd8067ecc95a1e7f3aba1; kayıpsız aktarım ve yerel hash kontrolü başarılı. Üç yama temiz kaynak alt kümesinde git apply --check PASS; candidate ile tüm mevcut dosya baytları eşleşti; git diff --check PASS.
- Yalnız üç mevcut oyun dosyası değişir: style.css de7e965b9e39994783685647a7ba4f198e427a13; moonlight.css 90c20332805f11201b588ea5938d66164b5be6e1; controls.js eaa8f88be20ae59b37cee17fc76c7708e442c550. Beş yeni Chromium harness eklenir. Oyun motorları, 100 kampanya, 11 Ay Tapınağı, Word Rain/SRS, kayıt, native Android, görseller, ses, workflow ve BALANCE_REPORT korunur.

## Taze test sonuçları
Node v22.16.0, Chromium 144.0.7559.96, Playwright 1.57.0; in-memory Chromium HTML/JS ve izole localStorage fixture; fiziksel Android DEĞİL.
- node --test tests/*.cjs: baseline 246/246, candidate 246/246 (0 fail, 0 skip). 68 Word Rain testi dahil.
- node --check: 11/11.
- python tests/layout-browser.py: 46/46 (tarihsel RED 34/46).
- python tests/layout-live-browser.py: 22/22 (tarihsel RED 13/22).
- python tests/layout-command-stability.py: 35/35 (tarihsel RED 31/35).
- python tests/layout-live-expanded.py: 90/90; ilk seri süre sınırına takıldı, ayrı taze tekrar tam PASS.
- python tests/layout-secondary-access.py: 45/45 (tarihsel RED 18/45).
- Beş viewport: 320x568, 320x640, 360x760, 390x844, 412x915; normal/reduced animasyon, gerçek motor, gerçek bomba kazanım/yön/kullanım, test fixture ile açılmış kademe 5, odak/hit test. 238 ayrı Chromium kontrolü; örtüşen senaryolar olabilir. Ana kontrol konumları test edilen senaryolarda değişmedi.
- Fiziksel Android/WebView/TalkBack/SAF/TTS, gerçek cihaz performansı ve yeni APK NOT_RUN. Önceki APK bu değişiklikleri içermez.

## Taze yerel log SHA256 (QA-7 paketi)
- QA7_BASELINE_NODE.log: 1e1a73cedd158345ea5ec75d99f5ebd974804bf80501d9c3741efca50fb52edf
- QA7_CANDIDATE_NODE.log: ba32df1fc5798dbda8f184bf570d69bc588eccda7d9fa2591fd9f1af81d26c6a
- QA7_layout-browser.log: 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
- QA7_layout-command-stability.log: b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
- QA7_layout-live-browser.log: 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
- QA7_layout-live-expanded.log: d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
- QA7_layout-secondary-access.log: f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904
- QA7_JS_SYNTAX.log: 33e94980efce062dc64858c57cdc595b66d885b5f15263f61a312ded28e0ff41

## Devam protokolü
Saatlik Automation_73eaa5f4d5748191a198af877865791a aktif, 11.05 TRT son çalışması aynı main üzerinde tamamlandı; ayarlar değiştirilmedi. Actions/workflow çalıştırma/değiştirme yok. Yalnız mevcut main, [skip ci], expected_sha ve force:false. Yeni commit doğrulamasında parent taban, tree, değişen blob ve tüm korunmuş bloblar yeniden okunur. Yeni sohbette canlı main ve otomasyonu önce kontrol et. Eski QA-6/7 adayını zaten teslim edilmiş yeni main'e tekrar uygulama. Sonraki bağımsız test-first iş: yerçekimiyle biten Word Rain dersinin açılma/ipuçları tutarlılığına gerçek RED varsa düzelt; sabit kontrol ölçümlerini daima koru. Cihaz kabulü ayrı ve açık kalır. Kullanıcı açıkça APK istemedikçe yeni APK üretme. 
