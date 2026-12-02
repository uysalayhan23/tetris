# QA-12 — Aktif kampanya kaydı ve bölüm ödülü kurtarma

Taban main 949f93830d8ea05b71e615ed6fb91156ed3a4024, tree 32efb7d85722bf578d22a4ffdbc7e3889e146345. QA-11 ZIP SHA256 f3d7aeacf26a223f0eb345af2be7ed4403baf95b14328f76448f2831cde05c9b doğrulandı. 54 yerel kaynak ve 12 yalnız API belge blob gerçek bayt SHA doğrulandı; 66 path/mode/hash üzerinden bağımsız kök tree eşleşti. Tam Git clone değildir; önceki yamalar yeniden uygulanmadı.

## RED → GREEN ve güvenlik
12 yeni gerçek Tetris motoru/VM entegrasyon testi, kontrollü gerçek iki satır hedefi ve hata enjekte eden Web Storage modeli. Eski tabanda 0/12 PASS, adayda 12/12. Test fixture geçerli eski v1 oynanabilir checkpoint oluşturur; gerçek hardDrop ile iki satır temizlenir. Yeni receipt beklentisi gibi sözleşme kontrolleri ayrı hata sayısı olarak yorumlanmamalıdır.
- Aktif kayıt getItem istisnası ile boş slot ayrılır; start ve explicit level okunamayan mevcut kaydı ezmez. Kelime Yağmuru bağımsız kalır.
- Boş kampanya metni geçersiz kayıt sayılır ve varsayılan yazım engellenir.
- Gerçek kazanılmış terminal checkpoint ve benzersiz completionId aktif slota önce yazılır. Başarılı terminal yazımı sonrası bölüm ödülü ve v1 kampanya kaydındaki isteğe bağlı lastCompletionId aynı setItem işleminde kalıcılaştırılır.
- Ödül yazımı başarısızsa bölüm/puan/yıldız/kristal/altın/günlük ilerleme RAM mutasyonları geri alınır; terminal checkpoint saklanır ve retry ile aynı oturum kurtarılır. Terminal yazımı da başarısızsa önceki oynanabilir checkpoint korunur; yeni ödül verilmez.
- Ödül yazıldıktan sonra active slot temizliği başarısız olursa son receipt aynı terminalin yeniden sayılmasını önler. Gerçek yeni oyun ayrı puan/günlük kredi alır, ilk-clear ödülü yeniden verilmez.
- Bekleyen terminal ödül çözülmeden yeni bölüm veya campaign import onun üzerine yazamaz. Normal v1 checkpoint yüklemesi aynı; terminal yüklemesi açık allowWon seçeneği ister, kazanma hedefini ve boş active alanını doğrular.
- Sınırlar: tek yazıcı, senkron Web Storage hata modeli; fiziksel disk kalıcılığı ve eşzamanlı yazıcılar kapsam dışı. Terminal yazımı başarısızken süreç ölürse son oynanabilir checkpoint'ten devam edilir; RAM'deki son hareket garanti edilmez. Yalnız son completion receipt saklanır, keyfi eski terminal replay/harici veri müdahalesi için güvenlik garantisi yok. Sıradan bozuk/oversize aktif kayıtların önceki fallback davranışı ayrı QA konusu. Uyarıda mevcut kayıt uyarısı metni yeniden kullanıldı; hata türüne özel mesaj sonraki QA. Günlük ödül claim/restorasyon/ayar çalışma zamanı mutasyonları ayrı görev.

## Taze kabul
- Baseline 279/279, candidate 291/291 Node, 0 fail/skip. Yeni RED 0/12, GREEN 12/12. JS 11/11.
- Eski Chromium altı harness: 46/46 + 35/35 + 70/70 + 22/22 + 90/90 + 45/45 = 308/308; birleşik komutta son erişilebilirlik grubu süre sınırına takıldı, ayrı taze koşu 45/45 PASS.
- Yeni layout-campaign-recovery.py: 70/70, gerçek motor ve DOM click, hata enjekte edilen in-memory localStorage, beş viewport 320x568,320x640,360x760,390x844,412x915 × TR/EN. Kazanma, başarısız ödül modalı, retry ve sonraki bölümde ana kontrol koordinatları eşit; JS page error yok. Toplam 378 Chromium kontrolü; örtüşen senaryolar olabilir.
- CSS/HTML, bölüm/kelime verisi, native, workflow, Word Rain/SRS kayıtları ve 100 bölüm/11 Ay Tapınağı korunur. Fiziksel Android/WebView/TalkBack/TTS/SAF/APK NOT_RUN.

## Test edilmiş aday blob
app/src/main/assets/js/app.js 3cb9545e33011599a5ffa4915c6c92ca2c0c93b5
app/src/main/assets/js/engine.js 1a5b65e56c6bb67d5d38accd99feaafd3c1c3340
app/src/main/assets/js/progression.js d12cf032baa2f10588699500c5c7fd8f57f76a82
tests/campaign-active-recovery.test.cjs c51fdab1df74e299cb681b3d7ad87758b251031a
tests/layout-campaign-recovery.py 2475cd16454dd67effa44aa4f4bbcb25699cb036

## Kanıt SHA256
BASELINE_NODE.log a516190619c3bb8d7d8366c1296c986dc253eeba881172707c47cecfeda2b139
GREEN.log c92d86a30c320669299e6c1b5a5f51cb3c23102baa3bcf468d4229240a465397
JS.log 5152e269eda3b7e2625d87fcbf7102e551410447309dee924476f81c632eadf2
NODE.log 3bf3404c30bd592be1b94a69362610ebceba54250bf18cb5a7679817c08fe4ed
RED.log 145fed455638aca8a125929a8dd5547cb909a0615017ab178eafe3ccb10f2b32
layout-browser.log 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
layout-campaign-recovery.log 06302f9baac9bfede9039e778b30d2a98a64d079708bb1603c80fa79c950b5c9
layout-command-stability.log b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
layout-gravity-browser.log f9a8d08542ce56116ea0d128516b612485d447799a867d6184ad00daa1049312
layout-live-browser.log 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
layout-live-expanded.log d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
layout-secondary-access.log f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904

## Devam
Canlı main ve Automation_73eaa5f4d5748191a198af877865791a kontrol et. Actions kullanma, mevcut otomasyonu bozma. Yalnız main [skip ci] expected-HEAD force:false. QA-13: günlük ödül claim, restorasyon build ve ayar yazma hatalarında RAM mutation rollback; hata türüne özgü TR/EN geri bildirim; sıradan aktif kayıt yazma/silme hatasında güvenli devam ve bozuk checkpoint ayrımını gerçek RED ile incele. Yalnız doğrulanan hataları onar. Sabit buton kabulü ve terminal reward receipt kazanımlarını koru. Fiziksel Android kabulü açık; APK yalnız açık kullanıcı talebi. Her tur eksiksiz kopyalanabilir devir promptu ve Devam Et butonu.
