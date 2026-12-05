# Kristal Krallığı V1.0 — Telefon R2 / Kesintisiz Tetris bölüm geçişi

Kullanıcı isteği: Tetris kampanyasında bir bölüm tamamlandığında oyun durmasın ve otomatik olarak üst bölüme geçsin.

## Uygulama
- 1–99. bölümlerin normal oyun içi zaferi, ödül ve tamamlanma makbuzu kalıcı olarak kaydedildikten sonra aynı oyun ekranında bir sonraki bölümü başlatır. Zorunlu zafer penceresi, ek dokunuş veya zamanlayıcı yoktur. Bölüme özgü mevcut başlangıç tahtası, hedefi ve hız kuralları kullanılır; eski tahta yeni bölüme taşınmaz.
- 9, 15, 25, 35, 55 ve 76. bölümlerde otomatik geçiş öğretici modalını açmaz; mevcut TR/EN öğretici metni kontrol açıklaması alanında gösterilir. Elle bölüm başlatıldığında önceki öğretici modalı da korunur.
- Sonraki bölümün oynanabilir checkpoint'i önceki terminal checkpoint'i doğrudan değiştirir; ödül yazımı başarısızsa geçiş yapılmaz. Yeni checkpoint yazımı başarısız olursa kalıcı terminal makbuzu korunur; yeniden açma/ödül kurtarma akışı çift ödülü engeller. Kurtarılan terminal zaferinde eski onay akışı korunur. 100. bölümün tamamlanmasında geçerli bitiş penceresi vardır, 101. bölüm veya otomatik 100 tekrarı yoktur.
- Ay Tapınağı, diğer oyunlar, soru içerikleri, ses ayarları, dashboard, save şemaları, 100 kampanya ve 11 tapınak korunur. Normal kullanıcı duraklatma, arka plan ve yenilgi davranışları korunur. Oyundaki sabit kontrol geometrisi ve kaydırma konumu geçiş sırasında korunur.

## Kanıt ve sınırlar
Canlı R1 HEAD `0e49b9dd73f15fa0edc965b642e6df7e7253f77c`, tree `861a34aed464ef3b3d94898691fccef76fdc777f`, 525 dosya. AF arşivindeki kaynaklardan ve gerçek GitHub R1 farklarından yerel R1 kaynak ağacı yeniden oluşturuldu; Git tree canlı R1 ile birebir eşleşti. R1 Actions 47427799108 başarılı. R2 main'e yazılmadı, Actions çalıştırılmadı.

- Yeni Node RED: 2/104 PASS, 102 FAIL; GREEN: 104/104 PASS. 99 ardışık bölüm sınırı, son bölüm ve dört kayıt/yeniden açılış senaryosu. Yakın-zafer kontrollü gerçek oyun motoru checkpoint'leri kullanılır; 99 bölümün baştan sona fiziksel oynanması anlamına gelmez.
- İlk hedefli regresyon 269/272; üç eski test, kaldırılan normal zafer modalı/terminal silme davranışını bekliyordu. Android geri tuşu testi yeni bölümde pause/map/home/resume ve ödül korunumu için güncellendi; iki terminal silme hatası testi ise gerçek ödül-yazma hatası ve yeniden deneme yolunda aynı güvenlik kanıtını koruyacak şekilde güncellendi. Test silinmedi.
- Öğretici yardımcı fonksiyonu ilk değişiklikte eski kaynak metni doğrulama regex'ini karşılamadı; parametre adı düzeltildi, eski test değiştirilmedi. Son hedefli Node: 276/276 PASS (104 yeni + 172 mevcut; R1 ses ve karma bulmaca kabulünün dört testi dahil).
- Chromium ilk ölçümleri 78/80 ve tanı tekrarı 79/80; başlangıç ekranı oturmadan örnek alınmış olabileceği için bölüm tamamlanmadan önce 300 ms ekran oturma süresi eklendi. Gerçek otomatik geçiş anında bekleme yoktur; geçiş hemen ve 300 ms sonra ayrı ayrı ölçülür. Nihai 94/94 PASS, 320×568, 320×640, 360×760, 390×844, 412×915, TR/EN. Gerçek canvas motoru; 0 px ölçümü, öğretici metni, sonraki checkpoint, yerçekimi, pause/resume, ödül makbuzu ve JS hata kontrolü. İlk geçici ölçüm sapmasının nedeni kesin olarak kanıtlanmadı.
- R2 tam Node regresyonu ve fiziksel Android kabulü bu turda yapılmadı. R1 üç iyileştirmesi korunur; R2 yeni APK henüz üretilmedi. Sadece kullanıcının açık izniyle doğrulanmış main üzerinde expected-HEAD force:false aktarımı ve tek yeni APK derlemesi yapılabilir; imza ve eski kayıtlar korunmalıdır. RELEASE/telefon kabulü açık.

Her tur sonunda eksiksiz yeni sohbet devir promptu, kullanıcı işi ve Devam Et butonu. Kullanıcıya teknik bilgisayar, Termux veya kaynak aktarımı yaptırılmaz.
