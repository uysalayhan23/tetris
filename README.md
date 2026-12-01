# Kristal Krallığı — Android Offline Puzzle Adventure

Özgün, reklam ve hesap gerektirmeyen, Android 8+ için 2.5D CGI hissi veren Tetris tabanlı macera oyununun **kaynak geliştirme sürümü**.

## Mevcut kod

- 7-bag, SRS dönüş, hold, ghost, score, combo, zaman adımlı düşüş, pozitif/negatif testleri bulunan bağımsız JS oyun motoru.
- 100 **parametrik** bölüm, beş bölge ve kademeli öğretici akış: combo 9, kristal 15, kilit 25, buz 35 ve özgün Işık Filizi 55. bölümde açılır. Geç combo hedefleri iki ile sınırlandırıldı; 100. bölüm uzun soluklu satır temizleme finalidir. Yerel yıldız/altın, krallık geliştirme ve üç günlük görev.
- Gerçek blok mekanikleri: dolu satırlarda iki aşamada kırılan buz; bitişik yeni blokla açılan kilit; satır temizleyerek toplanan kristal; komşu yerleştirmeyle uyanan **Işık Filizi** ve 76. bölümden itibaren ortogonal olarak yayılan özgün **Işık Zinciri**. Zincirle yayılan her filiz **75 puan Işık Yankısı bonusu** verir.
- Krallığın her bölgesinde beş aşamalı çevrimdışı CSS restorasyon sahnesi (yol, bahçe/fenerler, çeşme, flama, taç ışığı), bölge önizlemesi, ilerledikçe renk ve başlık değiştiren bölüm haritası, bölgeye özgü hafif prizmatik oyun çerçevesi, Işık Zinciri başarı penceresi ve kayıttan geri yüklenen hareketi azaltma desteği.
- Yedi mobil ekran: ana menü, harita, oyun, krallık, görevler, ayarlar ve **Kelime Yağmuru**. Çevrimdışı TR/EN metinler, seviyeye göre çevrilmiş hedef/öğreticiler, erişilebilir etiketler ve değişmeyen kampanya kayıt sürümü. **Ay Kayışı** uzun yukarı kaydırmayla stratejik HOLD; kısa ve iptal edilmiş jestler güvenle yoksayılır. Çevrimdışı kampanya JSON yedek aktarımı.
- **Yeni Kelime Yağmuru / Word Rain:** Ana menüde ayrı isteğe bağlı İngilizce/Türkçe öğrenme oyunu. Her dil için **3 kademe × 3 anlamlı kelime = 9 sözcük**, iki dilde toplam **18 çevrimdışı öğrenme hedefi**. Harfler birer birer düşer; oyuncu yatay veya dikey gerçek sözlük sırası oluşturunca yalnız kelime hücreleri patlar, üst harfler aşağı yerleşir. Anlam ipucu ve isteğe bağlı yazım ipucu vardır; Türkçede `Ü`, `İ` gibi harfler korunur. **7 sonuçsuz harf** sonunda düşen **bir adet bomba** bulunduğu satırı siler, tek başına kelime hedefini tamamlamaz. Kademeler sırayla açılır, sol/sağ/aşağı/bırak ve 320px uyumlu tek parmak kaydırma kontrolleri vardır. `crystal-word-rain-v1` ayrı yerel kayıt alanı her iki dilin ders durumunu saklar; kampanyanın altın/yıldız/aktif Tetris kaydı ve mevcut kampanya JSON yedeği değiştirilmez. Koyu sedef/turkuaz hafif 2.5D harf hücreleri, hareket azaltma ve TR/EN ekran okuyucu durumları bulunur.
- **Ay Tapınağı:** Görevler ekranında günlük dönen, **Ay Tapınağı Arşivi** üzerinden yeniden oynanabilen **on bir** çevrimdışı karma-mekanik bulmaca: buz+kilit, filiz+kilit, kristal+filiz, **Ay Prizması Köprüsü**, **Ay Feneri Kavşağı**, **Ay Feneri Bahçesi**, **Ay Aynası Yankısı**, **Ay Işık Kuyusu**, beş mühürlü **Ay Kaynağı Zinciri**, **Ay İkiz Kuyuları** ve yeni **Ay Donuk Fener Rölesi**. Son bulmacada 90° dönen fenerin kullanılmayan kolu iki katmanlı buzla kesilir; diğer kol üst kuyuya uzanırken eğik aynanın beslediği alt kuyu açılmadan ikinci ışın ve son kilit etkinleşmez. Altı bağımsız TR/EN hedef satırı, Ay Rehberi, simgeli lejant ve motorla aynı çizili ışık yolu vardır. Kampanya yıldızı, ödülü, kayıt şeması etkilenmez.
- **Zor bölümlerde açık hedef durumu:** 44, 58, 79 ve 86. combo bölümleri için en iyi combo ile güncel temizleme serisini ayrı gösterir, üç ardışık satır temizlemenin mantığını anlatır. **91. bölüm combo değil, 12 satır hedefidir**; TR/EN kalan satır, kule yüksekliği, 14/20 tehlike uyarısı ve 320px satır taşmama düzeni vardır. 200px genişlikli tahtada 18px kasıtlı yatay kaydırma bir hücre oynatır; çapraz titreme döndürme olarak kalır. 3. kademede sedef kemer, 4. kademede 2.5D aynalı kemer ve 5. kademede hareketsiz ışık kuyusu tacı kullanılır.
- Aktif oyunun parçalar, skor, Hold ve rastgele sıra durumu dahil yerel kontrol noktası; uygulama yeniden açılınca kaldığı yerden devam.
- İnternet izni olmayan Kotlin Android WebView kapsayıcı ve Android SAF yedekleme köprüsü.

## Test

```bash
node --test tests/*.cjs
```

Mevcut ortamda **114/114 Node testi** başarılı: 100 bölümün şema/kurulum/hedef tutarlılığı, özel bulmacalarda **12 farklı 7-bag seed**, normal bölümlerde en az **9/12 bot galibiyeti**, zamanlı/HOLD normal botta **168/174**, özel botta **126/126** ve düşük beceri normal botunda **88/116**. İlk sekiz Ay Tapınağı görevinin **40/40**, dokuzuncunun **5/5**, onuncunun olağan **5/5** kazanımı aynen korundu; onuncu ve on birinci bulmacalar ayrı ayrı beş seed × 320/360/520 ms olmak üzere üç baskı profilinde **15/15** sentetik bot denemesi kazandı. Yeni Kelime Yağmuru için iki dildeki **6 gerçek kazanma yolu**, yatay/dikey/tekrarlı/aksanlı kelime, bomba eşik-satır-gravite-kurtarma, negatif kelime eşleşmesi, zamanlı düşüş, bozuk kayıt, yeniden açılış, kampanya ayrımı ve 320px kaydırma test edildi. 44/58/79/86/91. bölümlerde eski iki zaman profiliyle **60 deneme / 13 bot galibiyeti**, gerçek 320px kaydırma hareketiyle ayrı **60 deneme / 14 bot galibiyeti** kaydedildi. Ayrıntılı ölçüm [docs/BALANCE_REPORT.md](docs/BALANCE_REPORT.md) içinde. **Bunlar insan oyuncu dengesi veya Android cihazda görsel QA kanıtı değildir.** Android SDK/Gradle ve çalışan Chromium bulunmadığından APK ile fiziksel görsel QA henüz yapılmadı. Derleme için [ANDROID_BUILD.md](ANDROID_BUILD.md) belgesini takip edin.

## Bilinen açık işler

- Kelime Yağmuru başlangıç sözlüğü iki dilde toplam **18 elle seçilmiş hedef** ile sınırlıdır; serbest metin sözlüğü, telaffuz seslendirmesi ve insanla pedagojik/zorluk testi sonraki aşamadır. Kelime kaydı mevcut kampanya JSON dışa aktarma dosyasına henüz dahil edilmez.
- 100 bölümün tamamı elle tasarlanmış veya gerçek oyuncularla dengelenmiş değildir; görev hedefleri parametriktir.
- 100 bölüm × 12 sabit 7-bag taş dizisiyle motor üzerinden sınanır. Farklı beceri düzeyleri, gerçek parmak hareketleri ve insan oynanışı için QA hâlâ gereklidir.
- TR/EN ana ekran, hedef, görev, krallık, Ay Tapınağı, bağlamsal ipuçları ve yedek hata metinleri çevrimdışı çevrilir; küçük ekran yerleşimleri ve TalkBack cihazda henüz doğrulanmadı.
- Gerçek Android APK, cihaz performansı, sesler ve haftalık etkinlikler henüz doğrulanmadı. Aktif oturum devamı kod ve sanal testlerde vardır; Android cihaz üzerinde doğrulanmalıdır.

## Geliştirme ve telif

Sabit konsept [docs/CREATIVE_DIRECTION.md](docs/CREATIVE_DIRECTION.md), genişletme promptu [docs/MASTER_PROMPT_TR.md](docs/MASTER_PROMPT_TR.md), sonraki adımlar [docs/NEXT_TASK.md](docs/NEXT_TASK.md). Ticari bulmaca oyunlarının tasarım varlıkları kullanılmadı. GitHub Actions veya workflow tanımı içermez.
