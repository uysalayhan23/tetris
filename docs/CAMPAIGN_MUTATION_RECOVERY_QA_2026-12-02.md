# QA-13 — Kampanya işlemleri ve normal checkpoint kurtarma

Taban main fb363d6799e97cc422a654f8a50339fe7b8fb9a0, tree d352ca20cf07c730d6845a119fbbca035c7ced6e. QA-12 ZIP SHA256 7f868466e198894a1d8c8089d090d819ae02200fa93e4a5a5c345a13c9a5fd28 doğrulandı. 56 yerel kaynak ve 13 yalnız API belge blob gerçek bayt SHA kontrolü. Tam Git clone değildir, önceki yamalar yeniden uygulanmadı.

## Onarım ve test kapsamı
- Günlük claim, restorasyon ve ayar işlemleri başarısız setItem durumunda tam önceki RAM state'e geri döner; başarılı retry tek işlem olarak işlenir. UI önceki ayar alanını geri yükler, TR/EN işlem türüne özel hata mesajları eklenir.
- Aktif checkpoint son RAM yazı veya silme niyetini saklar; home ve frame retry, arka plana almada zorunlu yazma denemesi. Aynı uygulama oturumunda başarısız silme kaybedilmiş oyunu eski oynanabilir durumdan açtırmaz. Yeni bekleyen snapshot eski niyetin yerine geçer. Terminal kazanma eski normal snapshot'ı iptal eder ve QA-12 receipt protokolü korunur.
- Yapılandırılmış uyumsuz/bozuk, boş veya oversized aktif kayıt karantinaya alınır; parse edilemeyen kısa legacy metnin önceki fallback davranışı korunur. Bozuk aktif kayıtların açık onaylı kurtarma/silme arayüzü bu turda yapılmadı.
- Tek yazıcı, senkron Web Storage hata modeli. Süreç ölümü sırasında RAM kuyruğunun veya silme niyetinin kalıcılığı garanti edilmez. Kaybedilmiş oyun silme başarısızken süreç kapanırsa eski kalıcı checkpoint kalabilir. Sürekli arızada retry hız sınırı ayrıca incelenecek.
- İlk test düzeneğindeki yetersiz altın ve geçersiz taş kuyruğu onarıldı, aynı nihai 10 test yeniden taban ve adayda çalıştırıldı. Sonuç RED 1/10 PASS (9 FAIL), GREEN 10/10. Son pozitif kontrol önceden de geçti; yeni adayda normal bekleyen kaydın terminal kazanmayı ezmediğini kontrol eder.

## Taze regresyon
- Baseline 291/291, candidate 301/301 Node, 0 fail/skip. JS syntax 11/11.
- Chromium 46 + 35 + 70 + 70 + 22 + 90 + 45 = 378/378. Son erişilebilirlik grubu birleşik koşuda süre sınırı, ayrı taze koşu 45/45. Beş viewport, önceki TR/EN terminal ödül geometrisi ve sabit buton kontrolleri korundu. Testler masaüstü Chromium ve VM fixture; fiziksel Android/WebView/TalkBack/TTS/SAF/APK NOT_RUN.
- CSS/HTML, native, workflow, oyun motoru, 100 kampanya, 11 Ay Tapınağı, Word Rain/SRS ve eski testler değiştirilmedi.

## Test edilmiş aday blob
app/src/main/assets/js/app.js fbfd3caeee2c3c83f7cd80a5103ee71751a7842a
app/src/main/assets/js/progression.js 53df34ba42fcacdc8429d3541ad6450d0b1d7092
app/src/main/assets/js/i18n.js be21b71bb8b5e441f5325aaf2114a9af709f8de0
tests/campaign-mutation-recovery.test.cjs 04e8ba528d9f527f609ae15730af98c5db62452f

## Taze kanıt SHA256
BASELINE_NODE.log aec2fce3af5fd4594986612874cc758e91047330d1b7cf95407983a9efab903b
GREEN.log 6cb35472e7e86fe79cd5d50768c7100c5df9be372d1cc4189e8b7642871c0fd8
JS.log 5152e269eda3b7e2625d87fcbf7102e551410447309dee924476f81c632eadf2
NODE.log c180fbbb34974452025e00771582df91e7ef0a63cdf9a74b7abecc01de596d5b
RED.log 1b81053f5a2563fa54e0b38901d8048ec3aeda89d978d95d76718ea250ce8810
layout-browser.log 765d71998c3852fdbb7ac19f0659288b777106ec49b415351158b0d525c13a2f
layout-campaign-recovery.log 06302f9baac9bfede9039e778b30d2a98a64d079708bb1603c80fa79c950b5c9
layout-command-stability.log b57777e8a1c8bd44a4f97240d3d58b3a558d017a5267e58b8b6171dfbb50b16e
layout-gravity-browser.log f9a8d08542ce56116ea0d128516b612485d447799a867d6184ad00daa1049312
layout-live-browser.log 31f75298d6d26c6b8c7ebc8c2aee2dd788e411a8814db3168f17ee883a1f8101
layout-live-expanded.log d276333c53941ec66be57c8030f400256a31f484d636317646592d9d94cdb171
layout-secondary-access.log f09b8d51271ffb566ee668f2fe0f68fa024c1a9249569c74d80e64b893d5a904

## Devam
Canlı main ve Automation_73eaa5f4d5748191a198af877865791a önce doğrula. Actions kullanma, otomasyonu bozma. Yalnız main [skip ci] expected-HEAD force:false, uzak SHA/tree/parent/blob doğrula. QA-14 öncelik: açık onaylı bozuk aktif kayıt kurtarma, lost-state tombstone ve başarısız silme sonrası cold restart, sürekli yazma arızasında retry sınırı ve eski/yeni checkpoint intent yarışları. Gerçek RED varsa onar. Terminal receipt, eski 301 Node ve 378 Chromium ile ana buton koordinatları korunmalı. Fiziksel Android kabulü açık, APK yalnız açık talep. Her tur eksiksiz yeni sohbet devir promptu ve Devam Et butonu.
