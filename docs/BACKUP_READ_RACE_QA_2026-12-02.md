# QA-17 — Asenkron yedek okuma ve ortak onay sahipliği

Taban main 741562ca40f27cb66c1cd0ef2e058442e7235d89, tree b4825a144204f06b6650b7b7bf631480291b2604. QA-16 tam kaynak ZIP SHA256 9e93714d755e1329bb6f5b33e2eccfae95a605e02eda6f2be8f5693f3863a5c6; 79/79 kaynak ve bağımsız Git tree doğrulandı. Önceki yamalar tekrar uygulanmadı.

## Onarım ve kapsam
- Ortak epoch ve modal sahipliği ile iki yedek akışında eski başarılı veya başarısız File.text callback'leri yok sayılır. En son seçim geçerli olur. Yeni modal ve iptal/back her eski okuma niyetini geçersiz kılar. Dosya input'u nesne yakalanınca temizlenir, eski finally callback'i yoktur.
- TR/EN iptal edilebilir okuma modalı; yalnız o anki onay/cancel çalışır. Kelime onayının görünür modal olmadan uygulanması engellenir. Dosya okuma fiziksel olarak iptal edilmez; sonuç yok sayılır. Native SAF picker sonucu gelmeden önceki yaşam döngüsü, eşzamanlı dış yazıcı ve fiziksel süreç ölümü kapsam dışı.
- Kampanya restore sırasında gerçek motorla oluşturulan geçerli dolu SRS review ve mastery/progress slotları byte düzeyinde korunur. Terminal receipt, activeGeneration, tombstone ve rollback mekanizmaları değişmedi.

## Taze doğrulama
- Baseline Node 332/332; yeni 11 test RED 1/11, GREEN 11/11. Son aday 343/343, fail/skip 0; JS syntax 11/11. Dolu SRS bağımsızlığı pozitif regresyon olarak önceki kaynakta da geçti; diğer 10 senaryo RED. Eski testler aynen.
- Chromium önceki dokuz harness 46+70+70+80+35+70+22+90+45=528/528. Paralel koşu süre sınırında kesildi; üç tamamlanmamış grup ayrı tam koşu 90/90, 45/45, 80/80. Yeni layout-backup-read-race.py 80/80; gerçek file input, DOM tap, gerçek File.text sonucu kontrollü geciktirilir, in-memory Web Storage ve gerçek motor fixture. Beş viewport × TR/EN; iptal, ters sıralama, çapraz gecikmiş hata, dolu review ve sabit ana kontrol koordinatları. Toplam 608/608.
- CSS/HTML, motor, native, workflow, içerik, eski testler ve kayıt şeması değişmedi. Fiziksel Android/WebView/TalkBack/TTS/SAF/APK NOT_RUN.

## Test edilmiş aday blob
app/src/main/assets/js/app.js 570d02e6a51c1b8ae470b75add11ddb081287ea8
app/src/main/assets/js/i18n.js 7f775eee86bf24d13d295dc5f33d40db51c7c1c8
tests/backup-read-race.test.cjs b28a3ce3d8b0d82fdcc58041cf1f9e852ed49f19
tests/layout-backup-read-race.py b05d5dbacb5d9d9b40ee48d01b98368ba8d28dd2

## Taze kanıt SHA256
BASELINE_NODE.log 5df13793f2b7965991304a3ca2d74c28da98965956ba046b207565880f4dc69b
GREEN.log b08220fd1a9d03900628643ec2df50439fe145be36618144dc922e8f4dd1be41
JS.log 5152e269eda3b7e2625d87fcbf7102e551410447309dee924476f81c632eadf2
NODE.log 9e5bcc7009a3a1f5bdcc9c960fc6e763c6cec6c155bd8808abdcb50b27ad5b24
RED.log f2bc4020aa22d07fc6f10628b0637f9b113c2e5f51bad5345ae2cfa6cbc413f0
layout-backup-read-race.log b7158fa18c37ab32addbd5c5d5c2da8fc1c5f02717694def5e4ca03434452dbf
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
Canlı main ve Automation_73eaa5f4d5748191a198af877865791a önce doğrula. QA-18: native dosya seçici yaşam döngüsü, Android back ve activity yeniden oluşturma sınırları; modal açıkken klavye/dokunma/bekleyen hareket sızıntısı ve iki yedek akışında gerçek DOM erişilebilirlik; gerçek RED ile incele, yalnız kanıtlanan hataları onar. 343 Node, 608 Chromium, ana kontrol koordinatları, kayıt bütünlüğü korunmalı. Actions yok, otomasyon değişmez, yalnız main [skip ci] expected-HEAD force:false, uzak SHA/tree/parent/blob doğrula. Fiziksel Android kabulü açık, APK yalnız açık talep. Her tur tam kaynak ZIP, test kanıtları, eksiksiz yeni sohbet devir promptu ve Devam Et butonu.
