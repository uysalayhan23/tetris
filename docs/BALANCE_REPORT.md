# Kristal Krallığı — 100 Bölüm Otomatik Oynanabilirlik Raporu

Tarih: 2026-11-30. Bu belge elle oynanmış bir denge sertifikası değildir; kaynakta sabitlenmiş çevrimdışı motor testlerinin tekrarlanabilir sonuçlarıdır.

## Kapsam

- 100 bölüm × 12 deterministik taş dizisi = **1.200 gerçek oyun motoru denemesi**.
- 58 normal bölüm (satır, puan, combo): bir hamle ileriyi değerlendiren basit sezgisel oyuncu; gerçek `rotate`, `move`, `hardDrop` kontrolleri. En fazla 100 taş/deneme.
- 42 özel bölüm (kristal, buz, kilit, Işık Filizi/Işık Zinciri): güvenli kenar yerleşimleri ve `O` taşını bekleyen, gerçek `move`/`hardDrop` kontrolleri. 12 sabit 7-bag dizisi.
- Pozitif/negatif motor testleri buzun iki darbesini, kilidin yalnız bitişik yerleşimde açılmasını, kristalin ancak satır temizlenince toplanmasını, filizlerin yalnız ortogonal bağlantıyla zincirlenmesini kapsar.

## Ölçüm

| Bölge | Normal bölümler | Kazanma / deneme | Başarı | Ortalama taş | Ortalama yıldız* |
|---|---:|---:|---:|---:|---:|
| Kraliyet Bahçesi | 18 | 216 / 216 | %100,0 | 14 | 1,79 |
| Kristal Ormanı | 12 | 143 / 144 | %99,3 | 21 | 1,65 |
| Bulut Şatosu | 10 | 113 / 120 | %94,2 | 31 | 2,13 |
| Yıldız Limanı | 9 | 105 / 108 | %97,2 | 29 | 2,15 |
| Ayışığı Krallığı | 9 | 107 / 108 | %99,1 | 31 | 2,43 |
| **Normal toplam** | **58** | **684 / 696** | **%98,3** | — | — |

Özel görevlerde **504 / 504 (%100)** kontrollü test tamamlandı. Birleşik toplam **1.188 / 1.200 (%99,0)**; normal ve özel görevlerde farklı iki bot politikası kullanıldığı için tek başarı yüzdesi oyuncu başarısının tahmini değildir.

\* Yıldız ortalaması başarısız denemeleri 0 kabul eder; kodda tanımlı bölüm yıldız eşiklerinden üretilir. Ortalama taş, tamamlanmayan denemeleri de içerir. Rakamlar yalnız 12 seed ve mevcut motor sürümü içindir.

## Test-first denge onarımları

İlk 12-seed regresyonu bölüm 72 için **6/12**, bölüm 93 için **8/12** başarı bildirdi. Her iki bölüm, zor combo2 görevleri arasında bilerek eklenen nefes alma kademeleri olarak combo1 hedefine ayarlandı. Hedefli ve tam testler sonrasında hiçbir normal bölüm 9/12 altına düşmüyor. Kalan en zorlu normal bölüm **58: 9/12** (combo2); insan QA önceliğidir.

**76. bölüm — Işık Zinciri:** dört komşu filiz, yeni yerleştirmeyle tetiklenen ortogonal ışık yayılımı üzerinden uyanır. Çapraz ve bağlantısız filizler yayılıma katılmaz. Motor / kontrol noktası / kayıt uyumluluğu regresyonları korunur.

## İkinci, zamanlı ve temkinli oyuncu modeli

Normal 58 bölüm × 3 farklı seed = **174 bağımsız deneme**. Bu model ilk botun tam kontrol yaklaşımından ayrı olarak gerçek motor `tick(ms)` ile düşüşü ilerletir; yön/döndürme için 85 ms'lik dokunuşlar, kısa bir bırakma öncesi bekleme, sınırlı hareket maliyeti ve gerektiğinde gerçek `hold()` kullanır. Yüksek maliyetli gereksiz HOLD/kısa hareket önyargısı ilk RED testinde yedi yanlış kırmızı üretti; bot politikası gözden geçirilerek düzeltilmiştir. Bölüm hedefleri sadece bu bot yüzünden değiştirilmedi.

- **168 / 174 galibiyet (%96,6)**; bütün normal bölümler en az 1/3 denemede tamamlandı.
- **270 HOLD kullanımı** ve **2.115 gözlenen yerçekimi adımı**; `tick` çağrıları sadece gösterim amaçlı değildir.
- Ortalama deneme süresi **8.703 ms sanal oyun saati**; insanın fiziksel tepki süresi veya oyun süresi olarak yorumlanamaz.
- Dikkat gerektiren normal bölümler: 5, 32, 65, 79, 86 ve 99 (her biri 2/3).

İki oyuncu politikasının başarı oranları doğrudan insan oyunu yüzdesi değildir. Özellikle HOLD kararları ve hareket değerleri modelin becerisini etkiler.

## Üçüncü doğrulama: zamanlı özel bulmaca oyuncusu

Önceki **1.200 motor denemesi** ve normal bölüm zamanlı botunun **168/174** sonucu değiştirilmedi. Ayrı bir testte **42 özel bölüm × 3 yeni 7-bag dizisi = 126 zamanlı deneme** yapıldı. Bu politika `tick(ms)` ile oyunu gerçekten ilerletir; dokunmatik boyutta yön hamleleri arasında 100 ms, iniş öncesinde 160 ms bekler, uygun olduğunda `HOLD` kullanır. Buz, kilit, kristal ve ışık zinciri hedefleri gerçek `move/hold/hardDrop` üzerinden kontrol edilir; doğrudan test için parça üretme/tahtayı düzenleme yapılmaz.

- **126/126 galibiyet (%100)**; 42 özel bölümün her biri 3/3 tamamlandı.
- **107 HOLD kullanımı**, **193 gözlenen düşüş adımı**; tüm denemeler zamanlıdır.
- Bu kontrollü görevlerde iki blok genişliğinde öğretici bir koridor bulunur. Bot stratejisi bu koridoru kullanabildiğinden başarı, zorlaşan rastgele düzenler veya insan başarısı için genelleştirilemez.
- Yeni güvenli mobil **Ay Kayışı**: kasıtlı, uzun dikey yukarı kaydırma `HOLD` yapar; kısa yukarı, iptal edilen ve kayıp dokunuşlar yanlışlıkla `hardDrop` yaratmaz. Bu davranış saf jest testleri ve gerçek uygulama kontrol entegrasyonuyla pozitif/negatif doğrulandı.

Oyun hedefleri ve mevcut puan/ödül ekonomisi, yeni bot uğruna değiştirilmedi. `CRYSTAL_BALANCE_REPORT=1` komutu `TIMED_SPECIAL_REPORT` satırını da yazdırır.

## Dördüncü doğrulama: düşük beceri, yanlış dokunuş ve yeni Ay Tapınağı

Önceki normal **684/696**, özel **504/504**, zamanlı normal **168/174** ve zamanlı özel **126/126** ölçümleri aynen korundu. Ayrı bir stres politikasında oyuncunun `HOLD` kullanmayı unutması, 260 ms'lik yavaş hareketler, her beşinci taşta yanlış yön hamlesi ve 410 ms bırakma tereddüdü modellenir. Gerçek motorun `tick`, `move`, `rotate`, `hardDrop` arayüzleri kullanılır.

| Bölge | Düşük beceri normal deneme | Başarı |
|---|---:|---:|
| Kraliyet Bahçesi | 31 / 36 | %86,1 |
| Kristal Ormanı | 21 / 24 | %87,5 |
| Bulut Şatosu | 14 / 20 | %70,0 |
| Yıldız Limanı | 13 / 18 | %72,2 |
| Ayışığı Krallığı | 9 / 18 | %50,0 |
| **Toplam** | **88 / 116** | **%75,9** |

- Normal modelde **647 gerçek hatalı yön dokunuşu** ve **6.420 gözlenen yerçekimi adımı** var. 44, 79, 86 ve 91. bölümler bu modelin iki taş dizisinde de kazanılmadı. Bunlar hedef düşürme gerekçesi olarak kullanılmadı; 40. bölümden sonraki iki-combo görevlerine bağlamsal, TR/EN **Ay Rehberi** ipucu eklendi.
- 42 özel bölüm × 3 seed üzerine 320 ms dokunuş/tereddüt ve yanlış yön basışı eklendi: **126 / 126**, **168 yanlış dokunuş**, **1.105 yerçekimi adımı**. Orta koridorlu öğretici özel bölümler bu stratejiyle çok kolay kalıyor; insan dengesi kanıtı değildir.
- **Yeni çevrimdışı Ay Tapınağı:** Buz Kapısının Anahtarı (buz+kilit), Kutup Işığı Bahçesi (filiz+kilit), Prizma Çiçeği (kristal+filiz). Her bulmaca iki bağımsız motor hedefinin **birlikte** gerçekleşmesini zorunlu kılar; başarısız uzak yerleşimlerle kazanılamaz. Günlere göre deterministik dönüşür. 3 bulmaca × 5 seed, yanlış dokunuş ve gerçek `tick` ile **15 / 15**; **15 HOLD, 4 yanlış dokunuş, 48 yerçekimi adımı**. 100 bölümlük kampanya dışında, ödül/ilerleme/checkpoint şemasından tamamen ayrı tutulur.
- `hud-progress` erişilebilir durum metni, yalnız değeri değişince yenilenir; ekran okuyucunun her çizim karesinde tekrar tekrar konuşması önlenir. 320 px portre kontrol boyutları için ayrı CSS eşiği ve odak halkaları korunur.

Yeni politikaların başarı yüzdeleri beceri dağılımı tahmini değildir. Yavaş parmak ve kasıtlı yanlış dokunuşlar kontrol edilen sentetik koşullardır; telefon ekranında dokunuş isabeti, kare süresi ve parmak yorgunluğu gerçek cihazda ayrıca ölçülmelidir.

## Beşinci doğrulama: Ay Prizması ve yeniden kurulan ışık yolu

Eski 100 bölümün **684/696 normal**, **504/504 özel**, **168/174 temkinli normal**, **126/126 temkinli özel**, **88/116 düşük beceri normal** ve **126/126 düşük beceri özel** ölçümleri değişmeden yeniden çalıştırıldı. Eski üç Ay Tapınağı bulmacasının **15/15** sonucu da korundu. Ayrı dördüncü bulmaca **Ay Prizması Köprüsü**, yalnız yan oyunda kullanılabilen yeni bir `targetPrisms` mekanizması getirir:

- Prizma ancak yeni yerleştirilen taşın kenar komşuluğuyla aydınlanır. Işık, her taş kilitlendiğinde dört dik yönde dolu hücrelerden yayılır; boşluk veya buz ışını durdurur. Işık kilitleri açabilir, komşu filiz zincirini tetikleyebilir; köprü sonradan kurulduğunda önceden aydınlanmış prizma yeniden çalışır. Çapraz ve uzak yerleşimler yanlış başarı vermez.
- Dördüncü bulmacanın orta iki hücresi başlangıçta boştur. İlk taşı bu açıklığa yerleştirip ışığın yolunu tamamlamak, sonra prizmanın yanına taş düşürmek iki farklı planlama adımıdır. Ters sırada denenen yol da oynanamaz duruma düşmez; dinamik ışık yeniden hesaplanır.
- **4 yan bulmaca × 5 seed = 19/20**, dördüncü **4/5**; bütün denemelerde toplam **20 HOLD, 8 yanlış yön hamlesi, 75 yerçekimi adımı**. Bir başarısızlık, zorluk farkının ölçülen işaretidir; insan başarı yüzdesi değildir.
- Pozitif/negatif motor testleri devam eden ışık yolu, kesilen yol, buz engeli, uzak/çapraz yerleşim, filiz uyandırma, bozuk `lit` işaretli checkpoint reddi ve eski v1 checkpoint'te eksik `prismsLit` değerinin sıfırla okunmasını kapsar.
- Oyuncu tahtasında sabit çizilen ay-yeşili ışık hatları, renk dışında `◇` sembolü, TR/EN Ay Rehberi ve erişilebilir oyun alanı adları eklenmiştir. Çoklu parmak hareketi tek-parmak jestini iptal eder; iptalden sonra hayalet `DROP` oluşmaz.

`targetPrisms`, kayıt/ilerleme şemasına veya kampanyadaki 100 bölümün hedeflerine eklenmedi. Yeni motor kontrol noktası alanı `prismsLit` isteğe bağlı okunur; önceki `version:1` oyun kontrol noktaları kabul edilir. Android cihaz görsel/touch QA hâlâ **NOT_RUN**.

**Yeni özgün ödül kuralı — Işık Yankısı:** Zincirleme yayılarak uyanan her filiz ekstra 75 puan kazandırır; yeni bloğa doğrudan temas eden ilk filizlere bu bonus verilmez. Puan, mevcut kontrol noktasında aynen saklanır; ay ışığı tonlu hafif kazanç penceresi görünür.

## Tekrar üretim

```bash
node --test tests/*.cjs
CRYSTAL_BALANCE_REPORT=1 node --test tests/solvability.test.cjs
```

## Sınırlar ve devam

Bot kararları sanal oyun durumuna dayanır ve insanın fiziksel tepki süresi, gerçek dokunmatik donanım, ergonomi, renk/animasyon performansı ve hata olasılığı ölçülmez. Üçüncü botta gerçek `tick` çağrıları bulunması bu sınırı değiştirmez. Bunlar PASS olarak sunulamaz. Sonraki aşamada farklı beceri politikaları, dokunmatik Android cihazlar ve zamanlı oyunlarla bölge bazlı denge yeniden doğrulanmalı. APK derlemesi ve gerçek cihaz QA henüz **NOT_RUN**.
