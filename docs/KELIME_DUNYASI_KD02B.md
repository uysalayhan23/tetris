# KD-02B — Sürümlü 50 kelimelik turlar

Taban main `c5391733e100812f4320c07f6fd0fedaa079338f`, tree `a1bc494370d0654bb893e28610d41bca2e5e26f3`, 102 dosya. KD-02A kaynak ve kanıt ZIP SHA256 değerleri ve yerel tree eşleşti.

Yeni normal turlar `kd01-v1` katalog kimliği, uint32 sıra tohumu ve 50 kelimelik sıralı snapshot saklar. İlk üç giriş kelimesi değişmez, sonraki 47 tohumlu Fisher–Yates karışımıdır. Kaydedilen sırayı yeniden türetip tam karşılaştırma yapar; bilinmeyen sürüm, eksik/çift/değiştirilmiş sıra ve geçersiz tohum reddedilir. Önceki 3/50 kelimelik kayıtlar ve tek kelimelik SRS tekrarları değişmeden okunur/yazılır. Gelecekte kd01-v1 sözcüklerini ve çevirilerini yerinde değiştirmeyin; yeni katalog için ayrı sürüm ve eski sürümlerin erişilebilir kalması gerekir. Bu turda daha büyük katalog etkinleştirilmedi.

Taze test: katalog RED 2/4 → GREEN 4/4; Node 366/366, Chromium 17 grup 1278/1278, Kotlin/JVM 18/18, JS 11/11, Python kaynak kabulü 4/4 (1677 kontrol). Sabit kontrol testleri geçti; CSS/HTML, SRS şeması ve yerleşik kelimeler değişmedi. Yeni fiziksel Android kabulü NOT_RUN.

Kaynak üyelik kontrolü: mevcut 250 EN teriminin 250'si SCOWL–CMU aday kesişiminde; mevcut 250 TR teriminin 247'si Zemberek `367f4450ad9b40cabe337a9820a9c4af07d572d8` kaynak blobunun filtrelenmiş adaylarında. KASE, KAĞIT, GALAKSİ eşleşmedi; bu sonuç sözcüklerin yanlış olduğunu ispatlamaz. Üyelik kontrolü anlam/çeviri veya aileye uygunluk kabulü değildir. Yerel curl exit 6, raw.githubusercontent.com DNS çözümlemesi başarısız; uzak API üzerinden kaynak okunabiliyor. Zemberek veri lisansı ve yerel raw byte aktarımı açık. SCOWL/CMU adayları 18126, Zemberek adayları 19212; hiçbirini otomatik oyun kataloğuna ekleme. Oynanabilir 250 TR + 250 EN korunur.

Sırada KD-02C: lisansı açık, kaynaklı ve denetlenen yeni kelime paketleri (5000+/dil hedefi); eski katalog kimliğini ve sıralamayı koruyarak yeni katalog sürümü, SRS ve yedek genişletme. KD-03–KD-07 ve QA-24 ses iptali açık. Work, Actions, APK, branch, PR ve force-push yok; otomasyon değişmez. Yalnız main, expected-HEAD force:false, [skip ci].
