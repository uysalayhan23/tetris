# QA-9 — geçici kayıt hataları ve bomba sonrası aynı kelime tekrarı

Taban 76c3ed1baf13c635744b5e29e29a4f111210c3c4, tree 5e3c44297e150ada454f4aecd61083082687d731. QA-8 ZIP SHA256 68eeef360eaa672601f5f9d330967b83761ea19df122c23711fb4181854bdad3 doğrulandı. 51 yerel taban blob ve 9 API belge blob SHA doğrulandı. Git DNS engeli sürüyor; tam yerel clone değildir.

## RED → GREEN
Gerçek Word Rain motoru, geçerli checkpoint, kontrollü RAF ve hata enjekte eden VM localStorage. Önceki yarım QA-9 adayında altı senaryo vardı; üç yeni negatif senaryo (ustalık kapatırken yazma hatası, aktif tekrarda ustalığı kapatma, arka plana alma) RED ile eklendi. Temiz QA-8 tabanında bütün 9 test: 3 PASS / 6 FAIL; adayda 9 PASS. Bomba ile aynı hedef tekrarı, ipucu temizleme, gerçek tekrar tamamlanmadan SRS ödülü vermeme ve durdurup yeniden açma senaryosu korunmuştur. Başarıyla kalıcılaştırılmış snapshot yeniden açılışta geri gelir.

## Onarım
app.js: anahtar başına son istenen RAM snapshot, yeniden yazma, mastery önce review silme sonra; gecikmiş tekrar okuma RAM'deki son snapshot'ı görür; başarılı öğrenme yedeği içe aktarımı eski kuyruğu iptal eder. Ustalık kapatılırken ayar önce yazılır ve aktif tekrar ana derse döner. Arka plana alınırken zorunlu son yazma denemesi. Süreç canlıyken depolama yeniden kullanılabilir olduğunda kurtarma; depolama sürekli bozuk veya süreç öldürülürken RAM'deki henüz yazılmamış verinin kalıcılığı garanti edilmez. Fiziksel cihaz veya tam çökme-atomik işlem iddiası yok.

## Testler
Baseline 254/254 Node, candidate 263/263 (fail/skip 0), yeni testler 9/9. Chromium 46+35+70+22+90+45=308/308; beş viewport, sabit ana oyun butonları 0 piksel test edilen senaryolarda. JS syntax 11/11. Yeni testler Node VM/gerçek motor ve storage hata fixture; yeni Android testi değil. Native, CSS/HTML, motor, yedek şeması, seviyeler, workflow korunur. Fiziksel Android/WebView/TalkBack/TTS/SAF/APK NOT_RUN.

## Kanıt SHA256
BASELINE_NODE.log d97229ecf9c907b2b9763b858a7d0ea0e33036031619f4b29a20af12ffd9da4d
NODE.log 33fae73eca5619437a4ceb197cc045619d84d799ce7f1b616d82bf0a6898537c
RED.log 1da11315b38ca4458315e987201c316b419418d3eb549e5b0ede62608ca517f9
layout-browser.log 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
layout-command-stability.log b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
layout-gravity-browser.log f9a8d08542ce56116ea0d128516b612485d447799a867d6184ad00daa1049312
layout-live-browser.log 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
layout-live-expanded.log d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
layout-secondary-access.log f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904

Test edilmiş aday blob:
app/src/main/assets/js/app.js e7565d36ac61ad06d281debecd0bcd4916c9997c
tests/word-save-recovery.test.cjs 5c299715972ea24e89604e7b46d75a6cfd54bc68

## Devam
Canlı main ve Automation_73eaa5f4d5748191a198af877865791a önce kontrol; eski yamaları tekrar uygulama. Sonraki bağımsız RED: geri alma journal'ı başarısızken bekleyen yazılar ve başlangıç okuma hataları nedeniyle eski veriye zarar verme ihtimalini test et; yalnız kanıtlı hataları onar. Her tur tam Node/Chromium, ana buton koordinatları, yalnız main [skip ci] expected-HEAD force:false ve uzak doğrulama. Actions kullanma, otomasyonu değiştirme; APK yalnız açık talep. Her tur eksiksiz yeni sohbet devir promptu ve Devam Et butonu ver.
