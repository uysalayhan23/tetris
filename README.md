# Kristal Krallığı — Android Offline Puzzle Adventure

Özgün, reklam ve hesap gerektirmeyen, Android 8+ için 2.5D CGI hissi veren Tetris tabanlı macera oyununun **kaynak geliştirme sürümü**.

## Mevcut kod

- 7-bag, SRS dönüş, hold, ghost, score, combo, zaman adımlı düşüş, pozitif/negatif testleri bulunan bağımsız JS oyun motoru.
- 100 **parametrik** bölüm, beş bölge ve kademeli öğretici akış: combo 9, kristal 15, kilit 25, buz 35 ve özgün Işık Filizi 55. bölümde açılır. Geç combo hedefleri iki ile sınırlandırıldı; 100. bölüm uzun soluklu satır temizleme finalidir. Yerel yıldız/altın, krallık geliştirme ve üç günlük görev.
- Gerçek blok mekanikleri: dolu satırlarda iki aşamada kırılan buz; bitişik yeni blokla açılan kilit; satır temizleyerek toplanan kristal; komşu yerleştirmeyle uyanan **Işık Filizi** ve 76. bölümden itibaren ortogonal olarak yayılan özgün **Işık Zinciri**. Zincirle yayılan her filiz **75 puan Işık Yankısı bonusu** verir.
- Krallığın her bölgesinde beş aşamalı çevrimdışı CSS restorasyon sahnesi (yol, bahçe/fenerler, çeşme, flama, taç ışığı), bölge önizlemesi, ilerledikçe renk ve başlık değiştiren bölüm haritası, bölgeye özgü hafif prizmatik oyun çerçevesi, Işık Zinciri başarı penceresi ve kayıttan geri yüklenen hareketi azaltma desteği.
- Altı mobil ekran: ana menü, harita, oyun, krallık, görevler, ayarlar. Çevrimdışı TR/EN metinler, seviyeye göre çevrilmiş hedef/öğreticiler, erişilebilir etiketler ve değişmeyen yerel kayıt sürümü. **Ay Kayışı** uzun yukarı kaydırmayla stratejik HOLD; kısa ve iptal edilmiş jestler güvenle yoksayılır. Çevrimdışı JSON yedek aktarımı.
- **Ay Tapınağı:** Görevler ekranından açılan, beş çevrimdışı karma-mekanik bulmaca: buz+kilit, filiz+kilit, kristal+filiz, **Ay Prizması Köprüsü** ve yeni **Ay Feneri Kavşağı**. Prizma yalnız dolu ortogonal hücrelerden ışık gönderir; fener gelen ışını köşede iki yana çevirir ve düz geçişe izin vermez. Köprü daha sonra kurulunca yol yeniden hesaplanır. İlerleme/yedek şemasına ve krallık ödüllerine dokunmaz. TR/EN isimli hedef ilerlemesi, Ay Rehberi, küçük ekran kartı, motorla aynı çizili ışık yolu ve restorasyonun son evresinde sabit fener ışığı.
- Aktif oyunun parçalar, skor, Hold ve rastgele sıra durumu dahil yerel kontrol noktası; uygulama yeniden açılınca kaldığı yerden devam.
- İnternet izni olmayan Kotlin Android WebView kapsayıcı ve Android SAF yedekleme köprüsü.

## Test

```bash
node --test tests/*.cjs
```

Mevcut ortamda **66/66 Node testi** başarılı: 100 bölümün şema/kurulum/hedef tutarlılığı, özel bulmacalarda **12 farklı 7-bag seed**, normal bölümlerde en az **9/12 bot galibiyeti**, zamanlı/HOLD normal botta **168/174**, özel botta **126/126** ve düşük beceri normal botunda **88/116**. Eski üç Ay Tapınağı görevi **15/15** korundu; daha erişilebilir köprü kurulumuyla dört görev **20/20**, yeni fener dahil beş görev **25/25** düşük beceri denemesinde kazanıldı. TR/EN isimli canlı hedef ilerlemesi, Ay Kayışı, çoklu dokunuş iptali, yan oyunun kampanya kayıtlarından ayrılığı, prizma/fener ışık fiziği ve eski v1 kontrol noktası uyumluluğu sınanıyor. Ayrıntılı ölçüm [docs/BALANCE_REPORT.md](docs/BALANCE_REPORT.md) içinde. **Bunlar insan oyuncu dengesi veya Android cihazda görsel QA kanıtı değildir.** Android SDK/Gradle bulunmadığından APK henüz derlenemedi. Derleme için [ANDROID_BUILD.md](ANDROID_BUILD.md) belgesini takip edin.

## Bilinen açık işler

- 100 bölümün tamamı elle tasarlanmış veya gerçek oyuncularla dengelenmiş değildir; görev hedefleri parametriktir.
- 100 bölüm × 12 sabit 7-bag taş dizisiyle motor üzerinden sınanır. Farklı beceri düzeyleri, gerçek parmak hareketleri ve insan oynanışı için QA hâlâ gereklidir.
- TR/EN ana ekran, hedef, görev, krallık, Ay Tapınağı, bağlamsal ipuçları ve yedek hata metinleri çevrimdışı çevrilir; küçük ekran yerleşimleri ve TalkBack cihazda henüz doğrulanmadı.
- Gerçek Android APK, cihaz performansı, sesler ve haftalık etkinlikler henüz doğrulanmadı. Aktif oturum devamı kod ve sanal testlerde vardır; Android cihaz üzerinde doğrulanmalıdır.

## Geliştirme ve telif

Sabit konsept [docs/CREATIVE_DIRECTION.md](docs/CREATIVE_DIRECTION.md), genişletme promptu [docs/MASTER_PROMPT_TR.md](docs/MASTER_PROMPT_TR.md), sonraki adımlar [docs/NEXT_TASK.md](docs/NEXT_TASK.md). Ticari bulmaca oyunlarının tasarım varlıkları kullanılmadı. GitHub Actions veya workflow tanımı içermez.
