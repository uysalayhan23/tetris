# QA-10 — öğrenme depolaması ve geri alma güvenlik kapısı

Taban main 60fd3241d7309d2a8cc464b0782e47e5557af4e2, tree 4369dad1f12e4eb8f812a9f8f86dad2fc697eefb. QA-9 ZIP SHA256 f0a9d3f39b73bf79cf3a341b4dfa6a986a56ff486fa6782928e7312ed681e6d7 eşleşti. 52 yerel kaynak blob ve 10 yalnız API belge blob gerçek bayt hash ile doğrulandı. 62 path/mode/hash ile bağımsız git write-tree --missing-ok eşleşti; tam clone değildir. Önceki yamalar tekrar uygulanmadı.

## Tespit ve onarım
- Başlangıçta journal recovery hatası sessizce geçilebiliyor, geçici getItem hatası varsayılan kayıtla sonuçlanabiliyordu. Üç öğrenme slotu ve journal güvenle okunmadan öğrenme başlatılmaz. Tüm okumalar alınmadan uygulama içi öğrenme verisi yüklenmez. Kalıcı bozuk journal korunur, otomatik silinmez.
- Başarısız içe aktarım sonrası journal dururken RAM kuyruğunun yazılması engellenir. Recovery tamamlandıktan sonra önceden bekleyen son değerler yeniden yazılabilir. Başarılı açık onaylı içe aktarım eski kuyruğu temizler.
- Son bilinen review baytları aynı tek WebView oturumunda kullanılır; geçici review okuma hatası eski geçerli oturumu yeni boş oturumla değiştirmez. Başarılı yazım ve içe aktarım cache'i günceller.
- Depolama güvenli değilse Kelime Yağmuru ilerlemesi geçici durur ve TR/EN uyarı gösterilir. Bu tercih veri koruması içindir; kalıcı depolama olmadan geçici oynama bu durumda engellenir. Süreç ölümü/kalıcı depolama arızası için yeni RAM verisi garantisi yok. Çoklu eşzamanlı yazıcı kapsam dışı. Bozuk normal kayıtların önceki fallback davranışı değişmedi; kampanya ProgressionStore ayrı görev.

## Test sonuçları
Gerçek motor ve geçerli checkpoint, kontrollü RAF, VM storage okuma/yazma/silme hatası. Son aynı 9 test üzerinde RED 1/9 PASS, 8 FAIL → GREEN 9/9. Ara test düzeneğinde hareket edemeyen son harf kullanıldığı saptanıp gerçek hareket edebilir harf ile değiştirildi; aynı nihai test taban ve adayda yeniden koşuldu.
- Baseline 263/263, aday 272/272 Node (fail/skip 0). 11/11 JavaScript syntax.
- Chromium 46/46, 35/35, 70/70, 22/22, 90/90, 45/45 = 308/308; son erişilebilirlik grubunun birleşik komutu zaman sınırına takıldı, ayrı taze çalıştırma tam PASS. Beş viewportta önceki ana buton sabitliği korundu.
- CSS/HTML, motorlar, kelime/bölüm verisi, yedek şeması, native, workflow aynı. Fiziksel Android/WebView/TalkBack/TTS/SAF/APK NOT_RUN.

## Test edilmiş bloblar
app/src/main/assets/js/app.js 077142f0660a25ade45cba4c768256ed50c24a16
app/src/main/assets/js/i18n.js 017b7543a54548fb9ae9f765ecfc2a45a9eff158
tests/word-storage-quarantine.test.cjs 6df23ed19154e4fe12869c7dba3a082efa363160

## Taze kanıt SHA256
BASELINE_NODE.log 43b1ac58d94086695387237a41a6f9ed48e2bd89f9101197ecce1b65ee94f207
GREEN.log 97e40503fa6ee146d522a4fd582ae869eedfcaf673b62aaaeec11f793f96e25e
JS.log 5152e269eda3b7e2625d87fcbf7102e551410447309dee924476f81c632eadf2
NODE.log 60f93f76926a85387a249997db2bb41dbd5a63e7ce65fd847f155b69d1423637
RED.log 20c41541c0323918e6e6511f6424dd53f9472114239c3d3a3945d74e9e0fc32f
layout-browser.log 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
layout-command-stability.log b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
layout-gravity-browser.log f9a8d08542ce56116ea0d128516b612485d447799a867d6184ad00daa1049312
layout-live-browser.log 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
layout-live-expanded.log d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
layout-secondary-access.log f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904

## Devam
Canlı main ve Automation_73eaa5f4d5748191a198af877865791a önce kontrol. Mevcut otomasyon ayarı değişmez; Actions/workflow yok. Yalnız main [skip ci] expected-HEAD force:false, uzak SHA/tree/parent ve blob doğrula. Sıradaki bağımsız iş: ProgressionStore başlangıç getItem hatası ve günlük görev yenilemesinin eski kampanya verisini ezmesi ihtimalini gerçek RED ile araştır. Öğrenme kayıtları ve sabit buton kabulünü koru. Fiziksel cihaz kabulü açık; APK yalnız açık talep. Her tur eksiksiz yeni sohbet devir promptu ve Devam Et butonu ver.
