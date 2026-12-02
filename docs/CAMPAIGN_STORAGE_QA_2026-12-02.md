# QA-11 — Kampanya başlangıç kayıt koruması

Taban main 3a409e77c78f9b42a5923aa516470822c9f338d0, tree 5f099c05613aeaf59d7ef662567ee72d328cba31, parent 60fd3241d7309d2a8cc464b0782e47e5557af4e2. QA-10 ZIP SHA256 4c3abdd8992af31d0a3026477e99a309b5f976e42ac8df3b4666459320d6e084 eşleşti. 53 yerel taban blob ve 11 yalnız API belge blob gerçek bayt SHA doğrulandı. Kök Git tree bağımsız SHA1 hesabıyla aynı. Tam Git clone değildir; eski yamalar yeniden uygulanmadı.

## Gerçek RED ve onarım
Yedi yeni test (ProgressionStore gerçek API ve VM uygulama, gerçek kaynak, hata enjekte eden storage) eski tabanda 0/7 PASS, adayda 7/7. Test fixture 20 kampanya bölümü, yıldız/altın/kristal/puan, restorasyon ve alınmış günlük görev ödülü oluşturur. Motorun oynanabilirliği için önceki motor regresyonları ayrı çalışır; bu fixture kampanya ilerleme API'sinin kabul ettiği stats kullanır.
- Başlangıç getItem istisnasından sonra günlük yenileme artık boş varsayılan kaydı diske yazmaz.
- Başarılı tekrar okumadan save, görev ödülü, bölüm tamamlama, restorasyon, ayar, reset, export işlemleri mevcut veriyi değiştirmez. Uygulama kampanya başlangıcını engeller, bağımsız Kelime Yağmuru çalışabilir.
- Geçici başlangıç okuma hatası kalkınca özgün ilerleme yüklenir, sonraki günlük yenileme yalnız günlük alanı ve zaman bilgisini değiştirir.
- Günlük yenileme yazma hatasında günlük state ve updatedAt geri alınır, görev sorgusuyla yeniden denenebilir.
- Test edilen bozuk JSON korunur; açık geçerli import bilinen bozuk kaydı onarabilir fakat okunamayan kayıt üzerine yazamaz.
- Sınırlar: başlangıç ve günlük rollover kapsamı; tüm çalışma zamanı yazma hataları/terminal ödül işlemi/aktif checkpoint atomikliği çözülmedi. Boş metin slotu ayrı test edilmedi. Depolama kalıcı arızası, süreç ölümü veya çoklu yazıcı garantisi yok.

## Taze sonuçlar
- Node baseline 272/272, candidate 279/279, 0 fail/skip. Yeni RED 0/7, GREEN 7/7. JS 11/11.
- Chromium 46/46 + 35/35 + 70/70 + 22/22 + 90/90 + 45/45 = 308/308, 5 viewport; ana oyun tuşları test edilen senaryolarda sabit. Eski testler değişmedi. CSS/HTML, motor, 100 bölüm, 11 Ay Tapınağı, Word Rain/SRS, kayıt şeması, native Android ve workflow aynı.
- Fiziksel Android/WebView/TalkBack/TTS/SAF/APK NOT_RUN.

## Test edilmiş aday blob
app/src/main/assets/js/app.js 0e20e30bccf2e66077523e76d7b590448e4f8ae1
app/src/main/assets/js/progression.js b659de2bbe0c0b38fa92d6e8c2dda9bc4ae67a75
tests/campaign-storage.test.cjs 90819ce2c72c71ab3b36419eda45e3940d7a19d0

## Kanıt SHA256
BASELINE_NODE.log 68d262001a790edc242797f6940daf33d16759af1ade86b5998a3da055ccfcdd
GREEN.log cd13ea225e0b7f9bb77cc6ac6eca6999d680261f85452d4dbc87244344891e41
JS.log 041300f1b604073972911b7974b936e8f397baeb875222effb08b0b24cf81f59
NODE.log b5f670bf0874ee175f0184ecd806db8eaf5bc7db684f4797daea1c47f70ab93a
RED.log 0bf727c30e768d9c5351e4e835068a3bffbf006d9a845b412ed377e44b354e59
layout-browser.log 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
layout-command-stability.log b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
layout-gravity-browser.log f9a8d08542ce56116ea0d128516b612485d447799a867d6184ad00daa1049312
layout-live-browser.log 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
layout-live-expanded.log d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
layout-secondary-access.log f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904

## Devam
Canlı main ve Automation_73eaa5f4d5748191a198af877865791a kontrol et. Actions kullanma; mevcut otomasyonu bozma. Yalnız main [skip ci] expected-HEAD force:false. Sıradaki QA-12: aktif kampanya checkpoint'i geçici okuma hatasında yeni oyunla ezilmesini önlemek, kampanya bitiş ödülü yazılamadığında kayıp checkpoint riskini gerçek RED ile incelemek; boş metin slotunu da negatif test et. Kanıtlı onarım ve tam regresyon; sabit buton kabulünü koru. Fiziksel Android açık, APK yalnız açık talep. Her tur eksiksiz kopyalanabilir devir promptu ve Devam Et butonu.
