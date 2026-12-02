# QA-15 — Kampanya geri yükleme nesli ve kayıt retry

Taban main e5bb19ebcf99cdb3ad5bc03eafd8da6322a9c8d7, tree 6dea2f7713f4e6a26297964b63b239faa100343a, tam kaynak ZIP SHA256 ff604a4f035f055970c2737cc4c985b514184b3c837b813b01a13534271369d1. 74/74 kaynak ve bağımsız Git tree doğrulandı. Saatlik otomasyon aktif, ayarları değiştirilmedi. Eski yamalar yeniden uygulanmadı.

## Onarım ve sınırlar
- Başarılı kampanya yedek yükleme yeni isteğe bağlı activeGeneration değerini aynı kampanya kaydında kalıcılaştırır. Normal aktif oyun checkpoint'i yeni nesille uyuşmuyorsa yeniden açılmaz; silme arızası ve yeniden açılışta dahi eski normal oturum yeni kampanyaya bağlanmaz. Başarıdan sonra önceki RAM yazma/silme niyeti ve Tetris motoru bırakılır. Başarısız restore eski kayıt ve bekleyen snapshot'ı korur. TR/EN başarı metni aktif oyunun yedekte olmadığını belirtir. Bu davranış seçilen kampanya yedeğinin eski normal aktif oyunu sona erdirmesi kararıdır; ayrı onay ekranı henüz eklenmedi.
- Restore öncesinde kalıcı aktif slot RAM kuyruğundan bağımsız okunur. Okuma hatası veya terminal ödül kaydı restore'u engeller; terminal receipt silinmeden önce eski yedekle ezilmez. Yeni normal ve terminal kayıtlar generation taşır. Önceki nesilsiz v1 kayıtlar, nesil oluşturulmadan önce uyumludur.
- Kesilmiş veya oversized kayıtta completionId/status:won işareti varsa normal bozuk kayıt silme onayı sunulmaz. Hiçbir tanınır ipucu kalmamış ağır bozulma kesin sınıflandırılamaz; bu tespit güvenlik/kriptografik doğrulama değildir.
- Kayıt deneme eşiği saat geri alındığında yeniden tabanlanır. Aktif kayıt için bir saatlik geri alma ve yeniden deneme sıklığı testi geçti. Aynı yardımcı öğrenme kayıt zamanlamasına da uygulanır, öğrenme regresyonu geçti; ayrıca sürekli saat manipülasyonu testi yapılmadı.
- Tek yazıcı ve senkron Web Storage hata modeli. Fiziksel disk kalıcılığı, sürekli depolama arızası, çoklu yazıcı, süreç ölümü ve düşürülmüş uygulama sürümünde nesil alanını yok sayma için garanti yok. Eski normal oyun verisini geri getirme kapsam dışı; eski yedek formatı kampanya ilerlemesini içerir.

## Taze testler
- Baseline 311/311 Node; yeni 10 test eski kaynakta 1/10 PASS, 9 FAIL, adayda 10/10 PASS. Tam aday 321/321, 0 fail/skip. JS syntax 11/11. Yeni fixture gerçek Tetris motoru ve hata enjekte eden VM Web Storage kullanır.
- Chromium önceki sekiz harness 46 + 35 + 70 + 70 + 22 + 90 + 45 + 70 = 448/448; beş viewport ve önceki iki dil senaryolarında ana kontrol koordinatları sabit. Yeni restore akışına özel Chromium testi bu turda yok. CSS/HTML, motor, native, workflow, 100 kampanya, 11 Ay Tapınağı, Word Rain/SRS, eski testler değişmedi. Fiziksel Android/WebView/TalkBack/TTS/SAF/APK NOT_RUN.

## Test edilmiş aday blob
app/src/main/assets/js/app.js 5cd2aaca5b3fbbf06c29922de078e72ff80a22ee
app/src/main/assets/js/progression.js 9edc47ccbe1d7790bd0ba44388dcb2ec68ceecc2
app/src/main/assets/js/i18n.js ce2987dc787f9ae7ff4f7a342c6fe41f673afd62
tests/campaign-restore-generation.test.cjs 0275925178ec7c3063eac4e8bce759c1545c0979

## Taze kanıt SHA256
BASELINE_NODE.log 6d58a5c3fe76ce9e6146bce86cabb2e4a2e3525e04f7d96dde980426febf6f1f
GREEN.log 6d169707a217cfdcca9c8e3542a5875215cfa3fea4a3a65c825c0f3df6820c93
JS.log 5152e269eda3b7e2625d87fcbf7102e551410447309dee924476f81c632eadf2
NODE.log 4d54dead83256f39d02c45a845d10a3fee456bf703acd917dda1ffcbf53ac73f
RED.log 5c3519adde6a9152e07011855aa033d55b4570104c1881ddcaab91d70638a9b6
layout-browser.log 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
layout-campaign-discard.log d35495f33b245382b539d64c1345c345a4c0b5093b7a6c67d85106e8a99c7c2c
layout-campaign-recovery.log 06302f9baac9bfede9039e778b30d2a98a64d079708bb1603c80fa79c950b5c9
layout-command-stability.log b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
layout-gravity-browser.log f9a8d08542ce56116ea0d128516b612485d447799a867d6184ad00daa1049312
layout-live-browser.log 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
layout-live-expanded.log d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
layout-secondary-access.log f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904

## Devam
Canlı main ve Automation_73eaa5f4d5748191a198af877865791a önce doğrula. QA-16: geçerli kampanya yedeğini yüklemeden önce açık onay/iptal, nesil uyumluluğu, eski yedek, yazma arızası ve Word Rain bağımsızlığı için gerçek RED ve DOM testleri; yalnız kanıtlı onarım. Sabit buton, lost-state, terminal ödül receipt korunur. Actions yok, otomasyon değişmez, yalnız main [skip ci] expected-HEAD force:false ve uzak SHA/tree/parent/blob. Fiziksel Android kabulü açık, APK yalnız açık talep. Her tur güncel tam kaynak ZIP, test kanıtları, eksiksiz yeni sohbet devir promptu ve Devam Et butonu.
