# KD-02A — Dil modu ve sözlük kaynak kabulü

Taban main `b1a816644bcbe375b722c02d460a90d798114f9b`, tree `9e5835421aadad42382b76259ad2bfc7b7b4f4f5`. KD-01 iki ZIP SHA256 ve yerel tree eşleşti. Work kullanılmadı.

## Teslim edilen ürün değişikliği
Öğrenme Bahçesi ayrıntılarında Tek dil · kelime oluştur ve İki dil · öğren seçenekleri. Tek dil modunda seçili hedef dili ile arayüz dili eşitlenir, hedefin kendisi gösterilir, geri bildirim/karne/erişilebilir ipucunda karşı dil çevirisi gizlenir. Bu bir yazım oyunudur; tek dilli tanım sorusu değildir. Dil modu yerel `crystal-word-display-v1` tercihi; eski oyun, SRS, yedek şemaları ve 50 kelimelik sabit turlar değişmez. Geçersiz tercih iki dile döner; tercih yazma hatası mevcut modu korur. Tercih mevcut öğrenme yedeğine dahil değildir. Genel arayüz dilinin yazılması başarısızsa dil modu değiştirilmez. CSS değişmedi.

## Kaynak kabulü ve sınırlamalar
`tools/catalog_intake.py` çevrimdışı SHA256-kilitli aday çıkarıcıdır; çıktıyı asla canlı katalog diye işaretlemez. İngilizce için kurulu hunspell-en-us 1:2020.12.07-4 SCOWL ve cmudict 1.1.3 kesişimi 18126 adet 3–8 harfli farklı biçim verdi. SCOWL girdi SHA256 `829a043cf078d1e80e886289a13823454977f442a239a859d2133ea61944aa60`, CMU `81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22`. Tam kaynak lisans bildirimleri ve inceleme-bekleyen aday JSON test kanıtındadır, oyunda dağıtılmaz.
Türkçe Zemberek `morphology/src/main/resources/tr/master-dictionary.dict` uzak blob `367f4450ad9b40cabe337a9820a9c4af07d572d8`: 29285 satır, aynı 3–8 harfli filtre ve Türkçe büyük harf dönüşümü ile 19212 farklı biçim. `LICENSE` blob `22775eaed6160a0bc22e43f81b6174e13e6f1a21`; README kodun Apache-2.0 olduğunu belirtir. Sözlük verisinin yeniden dağıtım hakları ayrıca teyit edilmelidir. Yerel DNS ve raw dosya aktarımı başarısız; Türkçe kaynak yerel byte/SHA256 doğrulaması henüz yok. Kaynak listesi üyeliği anlam, eğitim uygunluğu, soru-cevap veya çeviri doğruluğunu ispatlamaz. Adaylarda özel ad, argo, çekimli biçim veya nadir sözcük olabilir; otomatik oyun yayını yok. Mevcut oynanabilir katalog 250 TR + 250 EN olarak kaldı.

## Taze testler
Dil modu RED 0/2 → GREEN 2/2; Node 362/362. Kaynak kabulü RED eksik modül 0/4 → GREEN 4/4 Python. Chromium 17 grup 1278/1278, yeni mod testi 80/80 (5 viewport × 2 dil, iki yönde 0 piksel kayma, aynı kayıt). Kotlin/JVM 18/18, JS 11/11. Toplam 1673 kontrol. Fiziksel Android, yeni APK, gerçek SDK derlemesi NOT_RUN.

## Sonraki görev: KD-02B
1. Türkçe ham kaynağı sabit blob ile yerel byte doğrula; veri lisansını teyit et, İngilizce/Türkçe adayları kaynaklı içerik, aileye uygunluk, tekil kelime ve anlam bakımından denetle. En az 5000 onaylı kelime/dil hedefi; sahte tanım/çeviri yok.
2. Ayrı sürümlü, deterministik 50 sözcüklük turlar ve kayıtlı hedef snapshot; mevcut KD-01 turlarını/SRS kayıtlarını aynen koru. Tek dilli tanım sorularını onaylı kaynakla ekle. Katalog güncellemesi KD-06; soru havuzu KD-05, 10000+ soru/dil hedefi.
3. KD-03 Kelime Avı, KD-04 kelime yerleştirmeli çapraz bulmaca, KD-05 sorulu çapraz, KD-06 isteğe bağlı HTTPS güncelleme, KD-07 bütün oyunların entegrasyonu. QA-24 planlanmış ses iptali ve gerçek Android kabulü açık.
4. Mevcut ana kontrol koordinatları, 100 Tetris, 11 Ay Tapınağı, eski kayıtlar, 50 kelime, TR/EN ve çevrimdışı çalışma korunacak. Yalnız main, expected-HEAD force:false, [skip ci], Actions/APK/branch/PR yok, otomasyon değiştirilmez. Work kullanılmaz.
