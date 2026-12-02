# QA-8 — Kelime Yağmuru yerçekimi, ders ve ipucu tutarlılığı

Taban: 70f33cefcd5fd6bef173444c68914ee6f7da805b, tree 525cc53937eb7c79b7ce2644aa05fa9eb9d143b1. QA-7 ZIP SHA256 2e6982c46693eabdc3d77fe588d7163bd2fb75b0776209a09a87fa19af1e0553 doğrulandı. 49 yerel kaynak blob ve 8 API doküman blob bağımsız SHA1 doğrulaması, 57/57 özgün taban. Tam Git clone değildir. Önceki üç yama yeniden uygulanmadı.

## Gerçek RED ve onarım
Manuel wordAction ve RAF tick farklı sonlandırma yolları kullanıyordu. RAF gerçek hedef/terminal geçişini kaydetmiyor, kademe açmıyor, ipucu/telaffuz görünümünü sıfırlamıyor; 750ms eşik yüzünden terminal oyun artık tick almadığından kayıt bekleyebiliyordu. Sekiz yeni Node senaryosu eski app.js üzerinde 1 PASS, 7 FAIL; ara düzeltmede 7/8; eski tamamlanmış kaydın yeniden açılışı da onarıldığında 8/8. Kamu motor operasyonlarıyla gerçek harf yerleştirme, son harf iniş noktasında 1ms kalan kontrollü RAF. DOM/yerel kayıt/Android köprüsü VM fixture; fiziksel TTS değildir. Türkçe/İngilizce hedef geçişi, iki dilde final kademe açılışı ve anlık kayıt/reload, kademe 5 sınırı ve manuel eşitlik, SRS bir kez öğrenme ve ayrı review slotu, eski tamamlanmış geçerli kayıt onarımı, normal düşüşte ipucunu koruma. Ortak finishWordStep, unlockWordStage ve resetWordAids UI/ilerleme işlevleri. Eski TTS UI callback'leri geçersizleşir; cihazda başlamış sesin durdurulduğu iddia edilmez.

## Taze regresyon
- node --test: baseline 246/246, candidate 254/254; 0 fail/skip. JS syntax 11/11.
- Chromium önceki beş harness: 46/46, 22/22, 35/35, 90/90, 45/45.
- tests/layout-gravity-browser.py: 70/70, beş viewport (320x568,320x640,360x760,390x844,412x915), TR/EN, gerçek motor ve kontrollü RAF/localStorage fixture, gösterilen yardım, kazanılan dersin anlık kaydı, yardımın kapanması, yeni kademe ve aynı ana buton koordinatları, JS hata yok. Toplam 308 Chromium kontrolü; örtüşen senaryolar olabilir.
- Ana oyun kontrol geometrisi test edilen viewport/senaryolarda sabit. İkincil butonlar bilinçli sayfa kaydırmasında kayabilir. Fiziksel Android/WebView/TalkBack/TTS/SAF/performans ve APK NOT_RUN.

## Dosyalar
app/src/main/assets/js/app.js b1a9da249f23e1e3a4821c1f258c1b76e12077b6
tests/word-gravity-integration.test.cjs 4459d61337bb2bbbd146ddf511413b1a2296f3e4
tests/layout-gravity-browser.py e08ff8dfd17c6703fe3da55853116575ae59b2e1
Diğer oyun kodları aynen; yalnız devir belgelerine yeni kayıt eklenir.

## Yerel kanıt SHA256 (QA-8)
RED.log 18572547c2b8c5dcae3d90e2e1923d00b4e5fcc0155cd0ec5f970ceb050d969e
GREEN.log 764d20e937bb441a6964ecb2fff944ed623b906efd0b4898ca9d28bfd331c305
NODE.log 6f305a20d43ac2711e33e4ef54a6ec810ff5322fe4ecee72245010e0f2dbfa5d
BASELINE_NODE.log 6387fba693e0cd803d3be82f0525b12b80bbd53a1e0345b0670ef0c9974df831
JS.log 5152e269eda3b7e2625d87fcbf7102e551410447309dee924476f81c632eadf2
layout-browser.log 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
layout-command-stability.log b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
layout-live-browser.log 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
layout-live-expanded.log d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
layout-secondary-access.log f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904
layout-gravity-browser.log f9a8d08542ce56116ea0d128516b612485d447799a867d6184ad00daa1049312

Saatlik Automation_73eaa5f4d5748191a198af877865791a ayarları değişmedi. Yalnız main [skip ci] expected_sha force:false ve readback. Yeni APK yalnız açık kullanıcı talebi. Yeni sohbette canlı main/devirleri önce oku, eski yama tekrar uygulama, sonraki bağımsız görev için gerçek RED oluştur. 
