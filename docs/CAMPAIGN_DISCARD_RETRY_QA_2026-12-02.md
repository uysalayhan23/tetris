# QA-14 — Aktif kayıt onayı, kayıp oyun işareti ve retry sınırı

Taban main 978f1088cbc9925fa4af19fc65a09e9b09601c8a, tree 20f984a2e294b23ef0c60ddff6988a1fac68e0ad. Kullanıcının tetris-main.zip arşivi SHA256 b949c0bf1c1ca113f0635afc185908da2ed99ee6725b7b6b2672ca1449270a32. 71/71 özgün kaynak blob ve bağımsız Git tree eşleşti. Tam kaynak var; DNS nedeniyle yerel Git clone/push yerine GitHub API kullanılır.

## Onarım
- Bozuk, eski biçimli, boş veya boyut sınırını aşan aktif kayıt kendiliğinden silinmez. Açık TR/EN onay yalnız görülen ham kayıt için geçerlidir; iptal, okuma arızası, sonradan değişen geçerli kayıt ve tanınan terminal reward korunur. Buradaki kurtarma, bozuk aktif oturumu onayla silip yeni oyun başlatmadır; bozuk oyun verisini yeniden inşa etmez.
- Kaybedilmiş oyunun silinmesinden önce aynı slota kalıcı discarded işareti yazılır. Başarılı işaret sonrasında remove hatasında cold restart eski oyunu açmaz. İşaret yazımı başarısız olsa da başarılı silme yeterlidir; ikisi de başarısızsa süreç ölümü sonrası önceki kayıt kalabilir.
- Normal aktif kayıt yazma arızasından sonra tekrar denemeleri 750 ms eşiğiyle sınırlanır; en yeni RAM snapshot korunur. Yeni oturum önceki silme niyetini iptal eder; terminal ödül receipt mekanizması korunur. Saat geri alma, kalıcı depolama arızası, çoklu yazıcı ve fiziksel süreç ölümü için garanti verilmez.
- Önceki campaign-storage testi, bozuk kısa kayıt için yeni onay sözleşmesine uyarlanmıştır. Önceki kayıt koruma, bağımsız kelime modu ve 21. bölüm ilerleme kontrolleri korunmuştur.

## Taze doğrulama
- Özgün taban 301/301 Node; yeni 10 test özgün kodda RED 1/10, adayda GREEN 10/10. Tam aday 311/311, fail/skip 0. İlk tam koşudaki eski sözleşme testi hatası onay davranışına uygun hale getirildi; taze tam koşu PASS. JavaScript syntax 11/11.
- Chromium 46 + 35 + 70 + 70 + 22 + 90 + 45 + 70 = 448/448. Yeni layout-campaign-discard.py beş viewport ve TR/EN, gerçek DOM dokunma, gerçek motor, in-memory storage. Onay düğmesi görünür, iptal ham kaydı korur, silme kampanyayı değiştirmez ve yeni oyunda ana kontrol koordinatları değişmez. Önceki 378 kontrol tekrar PASS. Son erişilebilirlik grubu ayrı taze çalıştırıldı.
- CSS/HTML, motor, native, workflow, 100 bölüm, 11 Ay Tapınağı, Word Rain/SRS ve önceki özellikler korunmuştur. Fiziksel Android/WebView/TalkBack/TTS/SAF/APK NOT_RUN.

## Test edilmiş aday blob
app/src/main/assets/js/app.js 7e770e994e05bd4c03a4d0ef1fbaa64f7b3620a8
app/src/main/assets/js/i18n.js be2e435714d699769805505c78847680ce19120d
tests/campaign-storage.test.cjs 9cb5fa63f77e0e327d20a3d05a77d428f378168a
tests/campaign-discard-retry.test.cjs f5462b3e9acb348fcee39ba593ecd09973321ad6
tests/layout-campaign-discard.py 4c75839f5b579a6972deb70bc340ddab96781794

## Taze kanıt SHA256
BASELINE_NODE.log 6a2b89f13c5e4c3af829aed2105112cf06ae65aef2714ec178bbb56e614c1ef8
GREEN.log 60d089a3a3ce7ea1e06221b5301441810692d5933733461ddf18c41230faeeac
JS.log 5152e269eda3b7e2625d87fcbf7102e551410447309dee924476f81c632eadf2
NODE.log 771541fe944199408f92d5b554c7c3e2edf60945c0531a836d53594526e92cfe
RED.log 8878c2b011b1e515e251ea1ac25f64147a74b937a548a3223ec37e61bae5d5ae
layout-browser.log 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
layout-campaign-discard.log d35495f33b245382b539d64c1345c345a4c0b5093b7a6c67d85106e8a99c7c2c
layout-campaign-recovery.log 06302f9baac9bfede9039e778b30d2a98a64d079708bb1603c80fa79c950b5c9
layout-command-stability.log b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
layout-gravity-browser.log f9a8d08542ce56116ea0d128516b612485d447799a867d6184ad00daa1049312
layout-live-browser.log 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
layout-live-expanded.log d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
layout-secondary-access.log f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904

## Devam
Canlı main ve Automation_73eaa5f4d5748191a198af877865791a önce doğrula. QA-15: kampanya yedeği restore ile aktif oyun/terminal receipt uyumluluğu, eski RAM niyeti ve yeni restore çakışması, saat geri alma retry gecikmesi ve terminal tanımlaması belirsiz kayıtlar için gerçek RED; yalnız kanıtlanan hataları onar. 311 Node ve 448 Chromium kazanımlarını, ana buton sabitliğini koru. Actions yok, otomasyon değişmez, yalnız main [skip ci] expected-HEAD force:false, uzak SHA/tree/parent/blob doğrula. Fiziksel Android kabulü açık, APK yalnız açık talep. Her tur tam güncel kaynak ZIP, kopyalanabilir Yeni Sohbet Devir Promptu ve Devam Et butonu.
