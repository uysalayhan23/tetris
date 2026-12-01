# Kristal Krallığı — Android Offline Puzzle Adventure

Özgün, reklam ve hesap gerektirmeyen, Android 8+ için 2.5D CGI hissi veren Tetris tabanlı macera oyununun **kaynak geliştirme sürümü**.

## Mevcut kod

- 7-bag, SRS dönüş, hold, ghost, score, combo, zaman adımlı düşüş, pozitif/negatif testleri bulunan bağımsız JS oyun motoru.
- 100 **parametrik** bölüm, beş bölge ve kademeli öğretici akış: combo 9, kristal 15, kilit 25, buz 35 ve özgün Işık Filizi 55. bölümde açılır. Geç combo hedefleri iki ile sınırlandırıldı; 100. bölüm uzun soluklu satır temizleme finalidir. Yerel yıldız/altın, krallık geliştirme ve üç günlük görev.
- Gerçek blok mekanikleri: dolu satırlarda iki aşamada kırılan buz; bitişik yeni blokla açılan kilit; satır temizleyerek toplanan kristal; komşu yerleştirmeyle uyanan **Işık Filizi** ve 76. bölümden itibaren ortogonal olarak yayılan özgün **Işık Zinciri**. Zincirle yayılan her filiz **75 puan Işık Yankısı bonusu** verir.
- Krallığın her bölgesinde beş aşamalı çevrimdışı CSS restorasyon sahnesi (yol, bahçe/fenerler, çeşme, flama, taç ışığı), bölge önizlemesi, ilerledikçe renk ve başlık değiştiren bölüm haritası, bölgeye özgü hafif prizmatik oyun çerçevesi, Işık Zinciri başarı penceresi ve kayıttan geri yüklenen hareketi azaltma desteği.
- Yedi mobil ekran: ana menü, harita, oyun, krallık, görevler, ayarlar ve **Kelime Yağmuru**. Çevrimdışı TR/EN metinler, seviyeye göre çevrilmiş hedef/öğreticiler, erişilebilir etiketler ve değişmeyen kampanya kayıt sürümü. **Ay Kayışı** uzun yukarı kaydırmayla stratejik HOLD; kısa ve iptal edilmiş jestler güvenle yoksayılır. Çevrimdışı kampanya JSON yedek aktarımı.
- **Kelime Yağmuru / Word Rain:** Ana menüden ayrı isteğe bağlı İngilizce/Türkçe öğrenme oyunu. Her dil için **5 kademe × 3 sözcük = 15**, toplam **30 çevrimdışı hedef**. Yeni 4.–5. kademelerin **12 sözcüğü Cambridge/British Council referanslarıyla** [kaynak listesinde](docs/WORD_RAIN_VOCABULARY_SOURCES.md) belgelendi; eski 18 hedef aynen korunur. Harfler birer birer düşer; gerçek yatay/dikey eşleşmeler patlar, harfler yerçekimiyle yerleşir. Doğru kelimede **+50/+100 kesintisiz seri bonusu**, kurtarma bombasıyla zorlanılan kelimenin **ders sonunda tekrar kurulması** ve uzun kelimeyi yarıda kesmeyen `max(7, uzunluk+1)` bomba dengesi vardır. Bomba yalnız indiği satırı siler, sahte kelime tamamlanması sayılmaz. 1–5. kademeler **1600/1400/1200/1100/1000 ms** hızlanır; `Ü`, `İ`, `Ğ`, `Ç` korunur. Kademeye bağlı hareketsiz sedef/ay taşı 2.5D çerçevesi, 320px beş basamak seçimi, dört büyük kontrol, dokunma güvenliği ve TR/EN `aria-live` seri/tekrar/bomba durumları vardır. Eski `crystal-word-rain-v1` kayıtları ek alanlar olmadan açılır; kampanyanın altın/yıldız/aktif Tetris kaydı ve mevcut kampanya JSON yedeği değişmez.
- **Ay Tapınağı:** Görevler ekranında günlük dönen, **Ay Tapınağı Arşivi** üzerinden yeniden oynanabilen **on bir** çevrimdışı karma-mekanik bulmaca: buz+kilit, filiz+kilit, kristal+filiz, **Ay Prizması Köprüsü**, **Ay Feneri Kavşağı**, **Ay Feneri Bahçesi**, **Ay Aynası Yankısı**, **Ay Işık Kuyusu**, beş mühürlü **Ay Kaynağı Zinciri**, **Ay İkiz Kuyuları** ve yeni **Ay Donuk Fener Rölesi**. Son bulmacada 90° dönen fenerin kullanılmayan kolu iki katmanlı buzla kesilir; diğer kol üst kuyuya uzanırken eğik aynanın beslediği alt kuyu açılmadan ikinci ışın ve son kilit etkinleşmez. Altı bağımsız TR/EN hedef satırı, Ay Rehberi, simgeli lejant ve motorla aynı çizili ışık yolu vardır. Kampanya yıldızı, ödülü, kayıt şeması etkilenmez.
- **Zor bölümlerde açık hedef durumu:** 44, 58, 79 ve 86. combo bölümleri için en iyi combo ile güncel temizleme serisini ayrı gösterir, üç ardışık satır temizlemenin mantığını anlatır. **91. bölüm combo değil, 12 satır hedefidir**; TR/EN kalan satır, kule yüksekliği, 14/20 tehlike uyarısı ve 320px satır taşmama düzeni vardır. 200px genişlikli tahtada 18px kasıtlı yatay kaydırma bir hücre oynatır; çapraz titreme döndürme olarak kalır. 3. kademede sedef kemer, 4. kademede 2.5D aynalı kemer ve 5. kademede hareketsiz ışık kuyusu tacı kullanılır.
- Aktif oyunun parçalar, skor, Hold ve rastgele sıra durumu dahil yerel kontrol noktası; uygulama yeniden açılınca kaldığı yerden devam.
- İnternet izni olmayan Kotlin Android WebView kapsayıcı ve Android SAF yedekleme köprüsü.

## Test

```bash
node --test tests/*.cjs
```

Mevcut ortamda **120/120 Node testi** başarılı: 100 bölümün şema/kurulum/hedef tutarlılığı, özel bulmacalarda **12 farklı 7-bag seed**, normal bölümlerde en az **9/12 bot galibiyeti**, zamanlı/HOLD normal botta **168/174**, özel botta **126/126** ve düşük beceri normal botunda **88/116**. İlk sekiz Ay Tapınağı görevinin **40/40**, dokuzuncunun **5/5**, onuncunun olağan **5/5** kazanımı aynen korundu; onuncu ve on birinci bulmacalar ayrı ayrı beş seed × 320/360/520 ms olmak üzere üç baskı profilinde **15/15** sentetik bot denemesi kazandı. Kelime Yağmuru için iki dildeki **10 gerçek kazanma yolu**, ayrıca yeni kademelerde **12/12** zaman baskılı/yanlış yönlü kontrollü bot senaryosu, yatay/dikey/tekrarlı/aksanlı kelime, combo ve kaydı, bomba eşiği/satırı/tekrarı, negatif sahte kelime/bomba/kayıt, yeniden açılış, kampanya ayrımı ve 320px kaydırma test edildi. 44/58/79/86/91. bölümlerde eski iki zaman profiliyle **60 deneme / 13 bot galibiyeti**, gerçek 320px kaydırma hareketiyle ayrı **60 deneme / 14 bot galibiyeti** kaydedildi. Ayrıntılı ölçüm [docs/BALANCE_REPORT.md](docs/BALANCE_REPORT.md) içinde. **Bunlar insan oyuncu dengesi veya Android cihazda görsel QA kanıtı değildir.** Android SDK/Gradle ve çalışan Chromium bulunmadığından APK ile fiziksel görsel QA henüz yapılmadı. Derleme için [ANDROID_BUILD.md](ANDROID_BUILD.md) belgesini takip edin.

## Bilinen açık işler

- Kelime Yağmuru sözlüğü iki dilde toplam **30 sabit hedef** ile sınırlıdır; genel serbest kelime sözlüğü, telaffuz seslendirmesi, eğitimciyle kelime-seviye değerlendirmesi ve gerçek insan zorluk testi sonraki aşamadır. Ders-sonu tekrar **günler arası SRS değildir**. Kelime kaydı mevcut kampanya JSON dışa aktarma dosyasına henüz dahil edilmez.
- 100 bölümün tamamı elle tasarlanmış veya gerçek oyuncularla dengelenmiş değildir; görev hedefleri parametriktir.
- 100 bölüm × 12 sabit 7-bag taş dizisiyle motor üzerinden sınanır. Farklı beceri düzeyleri, gerçek parmak hareketleri ve insan oynanışı için QA hâlâ gereklidir.
- TR/EN ana ekran, hedef, görev, krallık, Ay Tapınağı, bağlamsal ipuçları ve yedek hata metinleri çevrimdışı çevrilir; küçük ekran yerleşimleri ve TalkBack cihazda henüz doğrulanmadı.
- Gerçek Android APK, cihaz performansı, sesler ve haftalık etkinlikler henüz doğrulanmadı. Aktif oturum devamı kod ve sanal testlerde vardır; Android cihaz üzerinde doğrulanmalıdır.

## Geliştirme ve telif

Sabit konsept [docs/CREATIVE_DIRECTION.md](docs/CREATIVE_DIRECTION.md), genişletme promptu [docs/MASTER_PROMPT_TR.md](docs/MASTER_PROMPT_TR.md), sonraki adımlar [docs/NEXT_TASK.md](docs/NEXT_TASK.md). Ticari bulmaca oyunlarının tasarım varlıkları kullanılmadı. GitHub Actions veya workflow tanımı içermez.
