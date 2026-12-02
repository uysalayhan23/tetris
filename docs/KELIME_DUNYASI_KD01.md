# Kristal Krallığı — Kelime Dünyası KD-01

## Taban ve kapsam
- main `d7ff4e7fc3be0eb8f51bdb7c064ea5d9ac9bbe54`, tree `d6fce46653ba4886b65a8a828464a4ed7e21bdf5`, 95 taban blob. QA-23 arşivi ve önceki APK workflow açıklaması ile bağımsız tree eşleşti.
- Yeni normal turlar dil başına 5 × 50 benzersiz hedef (250 TR, 250 EN). İlk 3 eski hedef aynı sırada; 235 yeni hedef her dile eklenir. Kelimeler 3–8 harf, özgün elle yazılmış başlangıç çevirileridir; bağımsız kaynak/lisans doğrulaması tamamlanmadı. Katalogda yer alan ancak aktif pakete girmeyen çiftler hedef sayısına dahil edilmez.
- Eski v1 oturumlar 3 hedefle bitirilebilir; yeniden başlatma ve yeni tur 50 hedef. Eski terminal kayıtlar, puanlar, unlock, bağımsız SRS ve v2 yedek integrity korunur. Yeni kayıt `roundSize:50` alanı ile sabit hedef dizisini seçer. Gelecekte katalog güncellemesi eski hedef dizilerini yeniden sıralamamalı; katalog sürümü ve oturum snapshot gereklidir.
- Genişletilmiş mod yalnız güncel hedefi eşleştirir; kısa sözlük kelimesinin uzun hedefin harflerini tüketmesi önlenir. Eski modun yan kelime puanları ve eski Ustalık Tacı koşulu korunur. SRS 250 hedefi tanır, kilitli kademeye ait kayıtlar yedekte reddedilir; küçük ustalık haritası ilk üç örneği ve gerçek toplam sayıyı gösterir. TTS yalnız cihazın yerel sesiyle; yeni kelimelerde yazılı IPA/sesletim hazır değilse açıkça belirtilir. Mevcut mod halen çift dilli öğrenme modudur.

## Gerçek kanıtlar
- `tests/word-extended-round.test.cjs`: RED 0/4 → GREEN 4/4; 10 normal tur, 500 gerçek çözüm, 3/25/49/50 checkpoint yeniden açılışı, eski v1 uyumu, sahte erken bitiş reddi, yeni kelime SRS/yedek ve tek kelime tekrar.
- Tam Node 360/360 (355 önceki + 5 yeni), tüm 16 Chromium grup 1198/1198 (1098 önceki + 100 yeni), native Kotlin/JVM 18/18, JS 11/11. Toplam 1587. Yeni `tests/layout-extended-word-round.py` gerçek Chromium'da 5 viewport × 2 dil, 49/50 → 50/50 → 0/50, 50 öge karne, koordinatlar aynı. Yeni gerçek Android APK/WebView/cihaz kabulü NOT_RUN. Bir toplu Chromium komutu süre sınırına takıldı; eksik gruplar ayrı çalıştırıldı ve tamamlandı. Önceki APK workflow değiştirilmedi, bu tur Actions 0.

## Sonraki geliştirme sırası
1. KD-02: TR ve EN 5000+ benzersiz kelime/dil hedefi; gerçek lisanslı kaynak, sözcük/çeviri doğrulaması, kaynak sürümü, tekrar ve Unicode kontrolleri. Oyun turuna 50 sözcüğü deterministik seç; farklı turlarda tekrarları azalt. Eski oturumların hedefleri değişmesin. Tek dilli TR/EN ipuçları ve mevcut iki dilli öğrenme seçenekleri. Uygun yerel telaffuz ve gerçek kaynaklı yazılı okunuşlar.
2. KD-03: Kelime Avı, sekiz yönde geçerli kelime yerleşimi, dokunmatik seçim, zorluk/kategori, kayıt ve erişilebilirlik.
3. KD-04: kelime havuzundan çapraz kutulara yerleştirme; geçerli kesişimler, çözüm doğrulaması ve kaydetme.
4. KD-05: sorulu çapraz bulmaca, bağımsız TR ve EN 10000+ gerçek soru-cevap hedefi, kaynak/lisans/cevap/yazım kontrolü ve güvenli dinamik üretim. Uydurma soru-cevap yok.
5. KD-06: yalnız kullanıcı isteğiyle HTTPS üzerinden sözlük güncelleme; doğrulanmış kaynak/manifest, boyut/şema/özet kontrolleri, atomik yerel kurulum ve rollback, mevcut katalog ve kayıtları koru. Çevrimdışı oyun varsayılan.
6. KD-07: özgün pastel dört oyunlu ana menü; tam TR, tam EN, çift dilli öğrenme; bütün modlar için gerçek regresyon, sabit ana kontrol geometrileri ve açık Android kabul. Yeni APK yalnız açık istekle.

## Kalıcı kurallar ve açıklar
Kullanıcı Work modunu istemiyor. Mevcut main, otomasyon değişmez, yeni branch/PR/force-push yok, yalnız [skip ci] expected-HEAD force:false. Actions yalnız açık izin ve doğrulanmış bütçe kapsamında zorunluysa; KD-01 için kullanılmadı. Telefon APK'sı QA-23'e aittir, KD-01 APK oluşturulmadı. 100 Tetris bölümü, 11 Ay Tapınağı, Moonlight Edition III, eski yedekler, ses ve sabit kontrol kazanımları korunur. QA-24 planlanmış ses notalarının iptali, Android fiziksel kabul ve kapsamlı dış kaynak doğrulaması açık. Her tur gerçek RED/GREEN ve taze tam regresyon, uzak SHA/tree/parent/blob doğrulaması, kaynak/kanıt ZIP SHA256, güncel devir promptu ve Devam Et butonu.
