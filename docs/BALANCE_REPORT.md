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

## Altıncı doğrulama: erişilebilir Ay Prizması ve köşe dönen Ay Feneri

Başlangıç `main` SHA `386fd2d70f39a738db99ae987d44321f016461a7`, tree `8d730b8ef3cb858baced6855ed075c18e8d467f3`. Eski kampanya ve kayıt motoru hedefleri değişmedi: **684/696 normal**, **504/504 özel**, **168/174 zamanlı normal**, **126/126 zamanlı özel**, **88/116 düşük beceri normal** ve **126/126 düşük beceri özel** taze regresyonda aynı kaldı.

- Önceki dördüncü yan bulmaca **19/20** sonucundaki tek başarısızlık `moon-bridge`, seed 43 idi: 13 taşlık sınır kaldırılıp 20'ye çıkarılsa bile prizma kenar sütunda uyanmadığı için 15. taşa kadar oynanıp kaybediliyordu. Prizma x0'dan, köprüyle doğrudan bitişmeyen fakat yaklaşılabilir **x2** sütununa taşındı; iki ayrı yerleşim/ortogonal köprü şartı kaldı. Aynı beş seed, yanlış yön dokunuşları ve gerçek `tick` ile **5/5**, önceki üç bulmaca **15/15**, dört bulmaca toplam **20/20**. Sadece botun parça limiti artırılınca kazanım olmamıştı.
- Beşinci çevrimdışı **Ay Feneri Kavşağı** üç hedef ister: `targetPrisms:1`, `targetLanterns:1`, `targetUnlocks:1`. `lantern:true` hücresi yalnız canlı prizma ışını değdiğinde kalıcı olarak `glowing:true` olur, `lanternsLit` bir artar. Işık fenerde **90° sola/sağa** döner, düz ilerlemez; dolu hücre zorunluluğu ve buz/boşluk engeli devam eder. Üstteki gerçek kilit açılır; sağdaki aldatıcı kilit doğrudan ışından yararlanamaz. Sonraki parça yerleşimleri ışığı yeniden hesaplar; çizilen Canvas çizgisi doğrudan motorun `getLightSegments()` hesabını kullanır.
- Yeni fener bulmacası **5/5** düşük beceri seed galibiyeti: 1 HOLD/deneme, toplam 14.360 ms sanal süre, 15 gözlenen yerçekimi adımı ve 1 yanlış yön dokunuşu. Toplam beş Ay Tapınağı görevi **25/25**. Önceki 19/20 tarihsel ölçüm silinmedi; yeni karşılaştırmalı sonuç, yalnız yeni yan bulmaca düzeni için geçerlidir.
- Adlandırılmış TR/EN hedef ilerlemesi (`Prizma 1/1 · Fener 0/1 · Kilit 0/1`), bağlamsal 90° ipucu, iki renk dışı sembol `◇` ve `◈`, 320px'e uyarlanan çoklu hedef satırı ve 5. restorasyon evresinde hareketsiz fener parıltısı eklendi. Geçerli `version:1` checkpoint eski `lanternsLit` alanı yoksa sıfır okur; sahte `glowing:true`/bozuk sayaç reddedilir; kampanya yedek şeması değişmez.

Toplam **66/66 Node test** PASS; yeni pozitif/negatifler fenerin düz ışın sızdırmaması, buz ve hava engeli, komşu bloğun tek başına feneri şarj etmemesi, iki ışın yönü, bozuk checkpoint ve Android sanal DOM TR/EN erişilebilir durumlarını kapsıyor. Gerçek insan veya Android cihaz QA sertifikası değildir; SDK ve çalışan Chromium ikilisi bulunmadığından APK/görsel NOT_RUN.

## Yedinci doğrulama: dört mühür ve gerçek zaman baskısı odağı

Canlı başlangıç `main` SHA `752213c4464ba9695362fae71c9af88912a61b8e`, tree `252ce4a4dd76122521597069a1f0738be93e5804`, parent `386fd2d70f39a738db99ae987d44321f016461a7`. Önceki 100 bölümün normal **684/696**, özel **504/504**, temkinli zamanlı normal **168/174**, temkinli özel **126/126**, düşük beceri normal **88/116** ve düşük beceri özel **126/126** başarıları kaynak regresyonuyla değişmeden doğrulandı. 66 başlangıç testine 6 test eklendi; **72/72** tam regresyon.

Altıncı çevrimdışı yan bulmaca **Ay Feneri Bahçesi** dört gerçek hedefi birlikte ister: bir prizmayı uyandır, bir feneri ışınla şarj et, dikey zincirde iki filizi çiçeklendir ve üstteki kilidi aç. Doğrudan yatay aldatıcı kilit yolu fenerde kesilir. Bitişik `O` yerleşimleri ve pozitif/negatif bağımsız mühür kontrolleriyle kazanılır. 320 ms yavaş dokunuş, HOLD, kasıtlı yanlış yön ve gerçek yerçekimi altında **5/5** seed başarı, **5 HOLD**, **1 yanlış yön**, **20 yerçekimi adımı**; ilk beş yan görev **25/25**, toplam **30/30**. Kampanya ödülü ve kayıt şeması değiştirilmedi.

**Beş zor kampanya bölümü** için eski düşük beceri botunu iki ayrı gerçek `tick` profiline parametrize ettik: temkinli-yanlış dokunuş (260 ms hareket, 410 ms bırakma, beş taşta bir hata) ve ağır baskı (380 ms hareket, 540 ms bırakma, üç taşta bir hata). Her biri altı farklı taş dizisiyle sınandı; hiçbiri doğrudan tahtayı yazmadı, 100 bölüm hedefleri değiştirilmedi.

| Bölüm | Gerçek hedef | Temkinli 6 seed | Ağır baskı 6 seed |
|---:|---|---:|---:|
| 44 | Combo 2 | 1/6 | 1/6 |
| 58 | Combo 2 | 2/6 | 2/6 |
| 79 | Combo 2 | 1/6 | 1/6 |
| 86 | Combo 2 | 1/6 | 1/6 |
| 91 | **12 satır** | 2/6 | 1/6 |
| **Toplam** | | **7/30** | **6/30** |

**13/60**, özellikle yanlış dokunuşu çok olan oyuncu için ciddi zorluk uyarısıdır; insan başarısına oran olarak çevrilmez. Önceki devir notunda 91. bölümün yanlışlıkla "combo2" diye anıldığını bu kaynak incelemesinde düzelttik: gerçek hedef **12 satır**dır. Combo2 için `maxCombo:2` gerçekten üç ardışık satır temizleyen hamle gerektirir. Yeni TR/EN Ay Rehberi bunu açık söyler; ekrandaki "en iyi combo" ile sıfırlanabilen "güncel temizleme serisi" ayrı gösterilir. 91'e uzun kule/satır yönetimi ipucu vardır; hedef azaltılmadı.

Mobil jest, Canvas'ın **gerçek çizilmiş CSS genişliği/10** ile 18–42 px hücre başına yatay hareket olarak kalibre edilir (eski 28 px yalnız güvenli yedek). 200 px tahtada 61 px kaydırma gerçek oyun motorunu **üç hücre** hareket ettirir; `touchcancel`, çoklu dokunma ve kasıtlı uzun yukarı HOLD eşikleri bozulmaz. Combo hedefleri 320 px'de ayrı satıra taşınır. 2.5D krallık çeşmesine üçüncü aşamada hareketsiz sedef kemer eklendi; pahalı sürekli animasyon yoktur. Bu sanal CSS/DOM ve Node testleri gerçek Android/TalkBack, ekran görüntüsü veya APK PASS iddiası değildir.

## Tekrar üretim

```bash
node --test tests/*.cjs
CRYSTAL_BALANCE_REPORT=1 node --test tests/solvability.test.cjs
```

## Sınırlar ve devam

Bot kararları sanal oyun durumuna dayanır ve insanın fiziksel tepki süresi, gerçek dokunmatik donanım, ergonomi, renk/animasyon performansı ve hata olasılığı ölçülmez. Üçüncü botta gerçek `tick` çağrıları bulunması bu sınırı değiştirmez. Bunlar PASS olarak sunulamaz. Sonraki aşamada farklı beceri politikaları, dokunmatik Android cihazlar ve zamanlı oyunlarla bölge bazlı denge yeniden doğrulanmalı. APK derlemesi ve gerçek cihaz QA henüz **NOT_RUN**.

## Onuncu doğrulama: iki tek-yönlü ayna ve zor hedef açığı

Başlangıç `main` **254f651f648425131f314f77066232855df3991a** (tree `65962390fe9263891a706452750b9e374a401568`, parent `752213c4464ba9695362fae71c9af88912a61b8e`), **72/72** eski test, 100 bölümün kayıt kimliği ve hedefleri korundu. Test-first yeni **Ay Aynası Yankısı** yedinci günlük karma bulmaca: `╱` aynası ışığı tek yöne çevirir; ayrı bir `╲` testinde doğu ışını yalnız güneye kırılır. Buz/hava ışını keser, fenerden farklı olarak ikinci kola ışın sızmaz. İki yansıma, prizma, iki filiz ve uzak kilitten oluşan **dört bağımsız mühür** iki gerçek `O` yerleşimiyle tamamlanır. Yeni botla `seed` 17/43/97/149/257 için **5/5** yavaş/HOLD/yanlış dokunuş/yerçekimi kazanımı, ilk altı görev **30/30**, yedi görev **35/35**. Bu gerçek insan başarısı değildir.

Eski karşılaştırmaların tümü yeniden çalıştırıldı, sayısal sonuçlar **değişmedi**: normal 12-bag **684/696**; özel 12-bag **504/504**; temkinli zamanlı normal **168/174**, özel **126/126**, düşük beceri normal **88/116**, özel **126/126**. Beş zor bölüm için aynı altı seed × iki profil **13/60** (7/30+6/30) kaldı. Botun gerçek engine `maxCombo`, `lines` ve her yerleşim sonrası zirve kule yüksekliği alındı; yeni `FOCUS_FAILURE_REPORT`:

| Bölüm | Hedef | Kazanma /12 | Ortalama hedef açığı | Ortalama zirve kule /20 |
|---:|---|---:|---:|---:|
| 44 | Combo 2 | 2 | 1,17 combo | 17,50 |
| 58 | Combo 2 | 4 | 0,83 combo | 17,00 |
| 79 | Combo 2 | 2 | 1,17 combo | 18,17 |
| 86 | Combo 2 | 2 | 1,25 combo | 18,17 |
| 91 | **12 satır** | 3 | **5,83 satır** | 17,67 |

Bu açıklar hem galip hem başarısız denemeleri kapsar; farklı hedef türleri doğrudan kıyaslanamaz. Yüksek kule zirvesi yavaş oyun modelinde risk birikimini işaret eder, fakat ölçüm **insan başarısı, tüm oyuncular için oran ya da tek başına hedef düşürme gerekçesi değildir**. 91'de hedef aynen 12 satır; ekranda TR/EN kalan satır ve canlı kule yüksekliği, 14/20 üzerinde göz yormayan dikkat metni var. 320px durum ayrı satıra alınır. Combo2 hâlâ üç ardışık temizleme hamlesidir. Dördüncü restorasyon evresine çizimsiz/hareketsiz aynalı kemer eklendi. `version:1` eski kontrol noktaları `mirrorsLit` yoksa sıfır okur; bozuk sayılar veya ayna yönleri negatif testte reddedilir. Tam regresyon **79/79** PASS; Android cihaz/gerçek Chromium görsel kalite ve APK **NOT_RUN**.

## On birinci doğrulama: Ay Işık Kuyusu ve 320px parmak botu

Canlı başlangıç `main` SHA **618bcd4e7ab5598eb2811c6252dc342f184dbcea**, tree `63ca5e6026ea2915eccd2ec26310a22b2beba429`, parent `254f651f648425131f314f77066232855df3991a`; saatlik otomasyon etkin, son kayıtlı koşusu yine 2026-12-01 00.06 TRT civarı `completed`, test/commit oluşturduğuna dair kanıt yok. Önceki **79/79** test ve altı devir belgesi doğrulandı; otomasyona dokunulmadı.

Test-first sekizinci yan bulmaca **Ay Işık Kuyusu** eklendi: `◎` kuyu yatay ve dikey canlı ışın aynı hücreye ulaştığında bir kez şarj olur. İki aynı yatay ışın, boşluk/buz ve yalnız bitişik parça **yeterli değildir**; eski optik mekaniği bozmaz. Prizma+ayna+kuyu+kilit dört gerçek hedefidir. İlk 320 ms düşük beceri beş-seed denemesinde **4/5** idi: `seed:257` ilk `O` taşını köprüye koyunca tam alt satır erkenden temizleniyor, henüz uyandırılmamış sol prizma kayboluyordu. Test RED ile tespit edildi. Alt sıradaki aldatıcı kilit, ışının doğru köşeden dönmesi nedeniyle sızdırmadan kilitli kalıyor ve satırı koruyor; böylece **5/5**, önceki yedi yan bulmaca **35/35** ve toplam **40/40** düşük beceri/HOLD/yerçekimi seed'i kazanılıyor. Hedefler azaltılmadı; yan görev kampanya kayıtlarına ödül yazmıyor.

320px Android benzetiminde 200px tahtanın 20px hücresinde kasıtlı yatay **18px** mikro-kaydırma artık bir adım; 18×16px çapraz titreme eski tap/döndürme olarak kalır. Çoklu dokunma, `touchcancel` ve uzun HOLD sınırı aynı kaldı. Bu gerçek telefon deneyimi değildir. `FOCUS_SWIPE_REPORT` yalnız gerçek `CrystalControls.gesture` eylemlerini kullanan ayrı 60 bot denemesi, eski 60 yavaş tek-tık denemesini değiştirmez:

| Bölüm | Gerçek hedef | Eski 12 yavaş deneme | Yeni 12 × 320px kaydırma | Kaydırma hamlesi | Kaydırma ort. hedef açığı |
|---:|---|---:|---:|---:|---:|
| 44 | Combo 2 | 2 | 2 | 650 | 1,17 combo |
| 58 | Combo 2 | 4 | 4 | 449 | 0,83 combo |
| 79 | Combo 2 | 2 | 2 | 396 | 1,17 combo |
| 86 | Combo 2 | 2 | 2 | 274 | 1,25 combo |
| 91 | **12 satır** | 3 | 4 | 436 | 4,33 satır |
| **Toplam** | | **13/60** | **14/60** | **2205** | — |

Bu veriler algoritmik kontrol davranışlarını karşılaştırır; insan başarı oranı, cihazda doğrulanmış ergonomi veya zorluk hedefi düşürme gerekçesi değildir. Eski normal/özel/timed/düşük beceri sonuçları **684/696**, **504/504**, **168/174**, **126/126**, **88/116**, **126/126** aynen. `version:1` eski checkpoint'lerde `wellsCharged` sıfır varsayılır; sahte `charged` ve geçersiz sayılar negatif testte reddedilir. Kuyu için ayrı TR/EN dört mühür bildirimi, `◎` lejandı, Canvas iç içe halka ve beşinci restorasyon evresinde hareketsiz 2.5D ay kuyusu tacı eklendi. Tam regresyon **85/85 PASS**. Android APK, gerçek TalkBack ve görsel QA **NOT_RUN**; ortamda çalışır Chromium/Gradle/Android SDK bulunmadıkça PASS sayılmaz.

## On ikinci doğrulama: karanlık ışık kapağı, Ay Kaynağı Zinciri ve arşiv

Başlangıçta canlı `main` SHA `ec42477f4ccd402461a049f286e055aba5c18f48`, tree `30094c41a2d2d02ddc87235b2ff43e53ad9eb2c4`, parent `618bcd4e7ab5598eb2811c6252dc342f184dbcea` doğrulandı. Saatlik otomasyon etkin; son kayıtlı 2026-12-01 06:59 TRT çalışması `completed`, bu SHA'dan ileri kaynak üretmedi; ayarlara ve GitHub Actions'a dokunulmadı. Önceki **85/85** test tekrarda doğrulandı. İlk ve ara tam taramada görülen tek geçici kırmızı, `app-integration.test.cjs` içinde rastgele başlayan geniş taşın sağ duvara +3 hücre gidememesiydi (`6 !== 7`); 7-bag motor kusuru değildi. Test, tüm taş türleri için genişliği olan sol koridora -3 kaydırmayı ölçer hale getirildi; UI testi **10 ardışık**, motor testi beş ayrı **25/25** çalışmada temiz geçti.

**Test-first RED→GREEN:** Işın `well:true, charged:false` hücresine geldiğinde kapıdan ilerlemez. Şarj yalnız aynı iz taramasında yatay+dikey canlı ışınla oluşur; yeni şarj edilen kuyular için ışın tekrar izlenerek **aynı taş yerleştirmesinde** ilerideki filizler ve kilit açılır. Tek eksen, ışık kaynağı kapalı veya karanlık kuyunun ilerisindeki kilit için negatifler; beş mühürlü **Ay Kaynağı Zinciri** için pozitif/negatifler geçer. Yeniden izleme yalnız yeni açılmış kuyular olduğu sürece devam eder (tahta hücre sayısıyla sınırlandırılmış). Eski sekiz bulmaca kendi **40/40** beş-seed düşük beceri/yerçekimi/HOLD kazanımını korur.

Yeni dokuzuncu bulmaca beş standart seed'de **5/5**; ayrıca 360 ms/hamle temkinli ve 520 ms/hamle ağır baskı profillerinde **5/5 + 5/5**. Temkinli: 24 yerçekimi adımı, 1 hatalı yön; ağır: 38 yerçekimi, 1 hatalı yön. Bu modeller çözümü bilen `O` yerleşim stratejisi kullandığından **insan başarısı kanıtı değildir**. Dokuz bulmaca Arşiv'de ödülsüz çevrimdışı açılır, kampanya kaydı ve hedefleri etkilenmez. `aria-live` TR/EN beş ayrı mühür ve karanlık kapı açıklaması, 320px hedef akışı, min. 48px arşiv düğmeleri, kapalı `×`/açık `+` Canvas, son restorasyon kademesinde hareketsiz su yansıması eklenip UI testleriyle doğrulandı.

Tüm eski referanslar aynı: normal **684/696**, özel **504/504**, temkinli normal **168/174**, zamanlı özel **126/126**, düşük beceri normal **88/116**, düşük beceri özel **126/126**, zor beş bölümde tıklama botu **13/60** ve kaydırma botu **14/60**. Gerçek hedefler 44/58/79/86 = **combo2**, 91 = **12 satır**; hiçbir hedef düşürülmedi. Tam Node regresyon **91/91 PASS**. Gerçek Android APK, TalkBack, 320px fiziksel dokunma ve Chromium görsel kalite **NOT_RUN**.

## On üçüncü doğrulama: sıralı Ay İkiz Kuyuları ve beş mühürlü optik zincir

Başlangıç canlı `main` SHA **fe4a34ae0712477c9e8ca8263930ce2c34eccf26**, tree **938bdbc0c6de5bd54678e679fc4a4daf9636b1d2**, parent **ec42477f4ccd402461a049f286e055aba5c18f48**; saatlik otomasyon etkin, son kayıtlı koşusu 2026-12-01 06:59 TRT, `main` ondan ileri değildi. Başlangıç **91/91 Node PASS**. İkinci bir kuyuyu doğrudan şarj etmek yerine **Ay İkiz Kuyuları** (`twin-well`) onuncu günlük/Arşiv bulmacası tasarlandı: alt kuyu birinci yatay+dikey birleşmede şarj olur, açılmış kapıdan çıkan dikey ışın üstteki ikinci kuyunun *ayrı* yatay ışınıyla birleşir. Ancak ikinci kapı da açılınca ikinci filiz ve son kilit ışık alır. İlk kuyuya ait filiz arada kalır. Beş gerçek hedef: `targetPrisms:1`, `targetMirrors:1`, `targetWells:2`, `targetBlooms:2`, `targetUnlocks:1`.

**Test-first RED→GREEN:** Günlük döngüde on eşsiz bulmaca, iki sıralı kapı ve kontrol noktasından devam etme, üst yatay kaynağı kapatınca yalnız alt kuyu+bir filizin etkinleşmesi, alt yatay kaynağı kapatınca hiçbir kuyunun/filizin/üst kilidin geçmemesi, bağımsız sahte kilit ve gerçek 7-bag + `tick`/HOLD/yanlış dokunuş izleri. Eski sekiz bulmaca **40/40**, dokuzuncu **5/5**; toplam önceki dokuz **45/45** korunur. Yeni çift-kuyu beş seed × 3 gerçek zaman profili: 320ms **5/5**, 360ms **5/5**, 520ms **5/5**; gözlenen yerçekimi adımı sırasıyla **20 / 24 / 38**. Bu profiller çözümü bilen botlardır, insan başarısı değildir. Yeni TR/EN `Ay Rehberi`, 5 mühürlü `aria-live` alanı, 320px Arşiv erişimi ve hareketsiz ikinci sedef su yansıması eklendi; mevcut kayıt şeması ve hedefler değişmedi.

**Denge dondurma doğrulaması:** Normal 12-bag **684/696**, özel **504/504**, temkinli normal **168/174**, temkinli özel **126/126**, düşük beceri normal **88/116**, düşük beceri özel **126/126**, 44/58/79/86 combo2 + 91 satır12 odak tıklama botu **13/60**, ayrı 320px kaydırma botu **14/60**. Hedefler yalnız bot başarısı nedeniyle düşürülmedi. Tam Node **96/96 PASS**. Gerçek Android/TalkBack/Chromium görsel kalite/APK **NOT_RUN**.

## On dördüncü doğrulama: Ay Donuk Fener Rölesi, iki ışık kuyusu ve gerçek buz yalıtımı

Canlı başlangıç `main` SHA **54076b8f985e1666c3afb0e2eb50e5f8b643c4b4**, tree **2c45d22bce6bba6ff69fdac36bfc78397ddec198**, parent **fe4a34ae0712477c9e8ca8263930ce2c34eccf26**; 2026-12-01 **06:59 TRT** saatlik koşu tamamlanmış, otomasyon ve `main` yerel doğrulamada yerinde duruyordu. Önceki **96/96** test temizdi; tüm 100 bölümün kimliği, ödülü, kayıt şeması ve görev hedefi değiştirilmeden saklandı.

On birinci çevrimdışı/Arşiv **Ay Donuk Fener Rölesi** (`frost-relay`) alışılmış düz yolun yerine **dört farklı optik olayın sırasını** zorunlu kılar:

1. Önceden aydınlanmış bağımsız üst prizma, dolu hücre zinciri boyunca `◈` feneri dikey besler. Fener 90° iki yana döner; sağdaki `ice:2` hücresinde ışın kesilir, soldaki ışın üst kuyunun yatay eksenine ulaşır.
2. Oyuncu iki gerçek `O` yerleşimiyle sol prizmayı açar, orta köprüyü tamamlar, `╱` aynayı besler ve alttaki `◎` kuyuda yatay+dikey ışığı birleştirir. Karanlık kuyu ileri ışın sızdırmaz.
3. İlk `◎` kuyunun şarjlı dikey ışığı, üst kuyunun önceden bekleyen fener ışığıyla buluşur. İkinci kuyu şarj olmadan üst filiz/kilit açılamaz. Alt kuyu önündeki filiz, aşama sırasının ayrı görünür teyididir.
4. Gerçek motorun bağımsız `targetPrisms:1`, `targetMirrors:1`, `targetLanterns:1`, `targetWells:2`, `targetBlooms:2`, `targetUnlocks:1` alanları **altı farklı mühür** olarak tamamlanır. Buz yalnız ışık yalıtımıdır: ışığın kendisi iki kat buz dayanıklılığını silemez.

**Test-first pozitif/negatif:** İki yerleştirme ve `version:1` eski checkpoint üzerinden gerçek `Engine.fromCheckpoint` kazanımı; üst prizmayı söndürünce **yalnız 1/2 kuyu ve 1/2 filiz**, fener besleyicisine `ice:2` eklenince **kapalı üst kuyu**, sağdaki gerçek `ice:2` çıkarılınca ise yalnız **yanlış ışın kolunun fiziksel devamı**, kapalı kuyudan üst kilide kısa yol yok. İlk on bulmacanın beşer seed'i **50/50** korunur: ilk sekiz **40/40**, dokuzuncu **5/5**, onuncu **5/5**. Yeni görevin üç gecikmeli gerçek `tick`+HOLD+yanlış yön profili:

| Sentetik düşük beceri profili | Gecikme | Kazanım | Yerçekimi adımı |
| --- | ---: | ---: | ---: |
| Olağan | 320 ms | **5/5** | 20 |
| Temkinli | 360 ms | **5/5** | 24 |
| Ağır zaman baskısı | 520 ms | **5/5** | 38 |

Altı TR/EN adlandırılmış `aria-live` mühür, fener-buz-kuyu yönlü Ay Rehberi ve Canvas ekran okuyucu etiketi, 320px altı hedef satırının sarılması, son restorasyon evresinde GPU yükü/animasyon/harici doku gerektirmeyen hareketsiz sedef-buz çiçeği sanal DOM/CSS testinde doğrulandı; gerçek cihaz görsel/TalkBack testi **NOT_RUN**.

**Değişmeyen kampanya denge tabanı:** 12-bag normal **684/696**, özel **504/504**, temkinli zamanlı normal **168/174**, zamanlı özel **126/126**, düşük beceri normal **88/116**, düşük beceri özel **126/126**. Bölüm 44/58/79/86 hedefi hâlâ **combo2**, bölüm 91 **12 satır**; tıklama botu **13/60**, 320px kaydırma botu **14/60**. Bunlar **insan kazanım oranı değildir** ve hedefleri düşürmek için gerekçe sayılamaz. Tam `CRYSTAL_BALANCE_REPORT=1 node --test tests/*.cjs` **101/101 PASS**, negatifler dahil sıfır başarısızlık. GitHub Actions kullanılmadı, saatlik otomasyon değiştirilmedi; Android SDK/Gradle/gerçek WebView/TalkBack/APK QA **NOT_RUN**.

## On beşinci doğrulama: Kelime Yağmuru — iki dilli düşen harf ve kurtarıcı bomba

Başlangıç `main` SHA **5f637a40a92463aa02a8a9b31be628bc0ef4776b**, tree **fbc1fc21a63d1ee72bf9bbc52d4403ddc8c25b74**, parent **54076b8f985e1666c3afb0e2eb50e5f8b643c4b4** canlı ve yerel doğrulandı. Saatlik otomasyon etkin, son koşu **2026-12-01 08:07 TRT** `completed`; kaynak ilerlememiş, ayarları değiştirilmedi. Başlangıç **101/101** Node PASS. Kullanıcının sözlük-öğrenme fikri ayrı `CrystalWordRain` 8×12 motoruyla eklendi; kampanya ve önceki on bir Ay Tapınağı mekanik/hedeflerine dokunulmadı.

| Öğrenme dili | Kademe 1 (3 harf) | Kademe 2 (4 harf) | Kademe 3 (5 harf) |
| --- | --- | --- | --- |
| İngilizce | CAT, SUN, DOG | BOOK, TREE, MOON | APPLE, WATER, LIGHT |
| Türkçe | BAL, KAR, GÜL | ELMA, KEDİ, MASA | KİTAP, KALEM, GÜNEŞ |

Her girişin karşı dilde elle seçilmiş anlamı vardır. Her hedef ayrı harf parçalarına bölünür ve tek tek düşer; iki dildeki **6 kademenin 18 gerçek kelimesi** test botunun doğrudan `move`/`hardDrop` kontrolleriyle sırayla kazanılmıştır. Aynı satır ya da aynı sütunda eksiksiz, doğru yönde dizilen sözlük kelimesi **yalnız kelime hücrelerini siler**, üst sütunlar gerçekten yerçekimiyle aşağı yerleşir. Çapraz `CAT`, aralıklı `C_A_T`, ters `TAC` veya geçersiz harf dizisi kazanamaz. Türkçede gerçek `Ü`, `İ` korunur; tekrarlı harfli BOOK/TREE gibi hedeflerde ayrı kolon gerekir. Her kademede üç doğru hedef sonraki basamağı açar; pratik dili genel UI dilinden bağımsızdır.

**Sürpriz kurtarma mekaniği:** Arka arkaya **7 başarısız harf** sonrası tam **bir bomba parçası** otomatik sıradaki düşen parçaya dönüşür; oyuncu hangi kolona bırakacağını belirler. Bomba indiği satırı siler, üst harfleri yerçekimiyle indirir, sayacı sıfırlar; **ücretsiz doğru kelime, sahte aşama/altın veya zincir ödülü vermez**. Negatif ve pozitiflerde ikinci hayalet bomba oluşmadığı, bomba checkpoint'ten geri gelince tek kez kullanıldığı, temizlenen satır sonrası hedefin hâlâ gerçek harf yerleştirmeleriyle kazanıldığı doğrulandı.

**Denge ve erişim kontrolü:** Kademeler sırasıyla **1600/1400/1200 ms** gerçek `tick` gecikmesi kullanır; `pause`/`resume`, şüpheli `version:1` kayıt reddi ve iki dilin bağımsız yerel devam alanı test edildi. 320px sanal Android'de 216px Canvas üzerindeki **27px gerçek harf hücresi** dokunuşu bir kolon kaydırır; ikinci parmak işlemi iptal eder. TR/EN anlam/iptucu/bomba/sonuç `aria-live`, yeni yedinci ekran ve hafif donuk CSS/Canvas 2.5D görselleri sanal DOM/CSS testlerinden geçti. Ayrı `crystal-word-rain-v1` kaydı, kampanyanın `crystal-kingdom-active-v1`, `crystal-kingdom-save-v1`, altın/yıldız/100 bölüm kimliği ile mevcut JSON yedek şemasını değiştirmez. İki dilin ders ilerlemesini de içeren uygulama-genel SAF yedeği **henüz yok**; gelecekte sürümlü, test-first eklenmelidir.

Tam Node regresyonu **114/114 PASS**. Önceki tüm ölçümler aynı: normal **684/696**, özel **504/504**, zamanlı normal **168/174**, zamanlı özel **126/126**, düşük beceri normal **88/116**, özel **126/126**, dört combo2 (44/58/79/86) + 91 satır12 için tıklama **13/60**, kaydırma **14/60**, Ay Tapınağı eski on görevin **50/50** ve yeni on birincinin **15/15** üç profil izi. **Bunlar insan başarı oranları değildir.** Gerçek Chromium `/usr/lib/chromium/chromium` bulunamadı, Android SDK/Gradle/gerçek Android/TalkBack/APK/görsel QA **NOT_RUN**. GitHub Actions ve saatlik otomasyona dokunulmadı.

## On altıncı doğrulama: Kelime Yağmuru 5 × 2 ders, seri/tekrar/bomba dengesi

Başlangıç `main` **eae70ff0050751560c85be902f8a977db0751483** (tree **ba4527213019d0f723f9c580bbf6bb473f82b386**) canlı doğrulandı; 2026-12-01 **08:07 TRT** saatlik koşu `completed`, otomasyon ayarı değişmedi. **114/114 eski test PASS**. Eski 18 öğretici sözcük ve altı kazanma izi korunarak Cambridge/British Council üzerinden doğrulanmış **12 yeni hedef** eklendi (kaynak ve anlam listesi `docs/WORD_RAIN_VOCABULARY_SOURCES.md`). Yeni toplam **30 hedef**: 2 dil × 5 ders × 3 sözcük. Gerçek motor kontrolüyle yeni dört dersin tamamı **4/4**, önceki altı ders **6/6** kazanılabilir. Ek kontrollü gerçek zaman profili:

| Profil | Dil / ders / tohum | Gerçek `tick` | Yanlış yönlü hareket | Sentetik kazanım |
| --- | --- | --- | --- | --- |
| İleri ders, temkinli dokunuş | EN + TR, ders 4 ve 5, 17/31/53 | her hamlede 520 ms | dört hamlede bir yanlış yön, güvenli geri alma | **12/12** |

Yeni puan eğrisi hedef başına `100 × uzunluk`, aralıksız hedef serisinde ikinci sözcük **+50**, üçüncü ve sonrası **+100**; seri en fazla 3, bomba kullanıldığında sıfır. Bu bonus bir dersin üç sözcüğü ilk denemede temizlenirse temel skora **toplam +150** ekler. Bomba kullanılan hedef, ana üç hedef tamamlanınca **zorunlu ders-sonu tek tekrar** olarak döner; bomba hedef sayısını/altın-yıldızı artırmaz. Uzun `KELEBEK` için 7 harfe karşı 8 sonuçsuz harf eşiği, kısa hedeflerde 7 olarak sabit tutuldu. V1 eski kayıtlarının yumuşak geçişi, sahte review/seri/bomba negatifleri ve yeni dersin kayıttan açılması test edildi. Bu algoritmik öğrenme alıştırmasıdır, klinik veya eğitimsel olarak doğrulanmış SRS değildir.

**Dondurulan kampanya tabanı:** normal **684/696**, özel **504/504**, zamanlı normal **168/174**, zamanlı özel **126/126**, düşük beceri normal **88/116**, özel **126/126**; zor 44/58/79/86 combo2, 91 satır12; tıklama botu **13/60** ve 320px kaydırma botu **14/60** (insan verisi değildir). Ay Tapınağı ilk on **50/50** ve on birinci 3×5 **15/15** eski izi. Yeni kelime puanları ve kayıtları tüm bu tabandan bağımsızdır. Tam **120/120 Node PASS**. 320px sanal DOM/CSS/dokunma testleri PASS; çalışan gerçek Chromium ikilisi, Android SDK/Gradle, gerçek telefon, TalkBack ve APK QA **NOT_RUN**. GitHub Actions ve saatlik otomasyona dokunulmadı.

## On yedinci doğrulama: İsteğe bağlı 1–30 gün Ustalık Bahçesi ve iki eksenli bomba

Başlangıç canlı `main` **0c7a61227f33b81ad1f277f00927631995fd585d**, tree **e7ca7904ed860423d3475a4e068ff2012f5810cd**; 2026-12-01 08:07 TRT otomasyon koşusunun sonucu `completed` ancak commit veya tam test çıkarılmadı. Yeni canlı çalışma yalnız en son main'i devraldı. Başlangıç **120/120 PASS**, bitiş **129/129 Node PASS**. Eski 30 sözlük girişi, beş kademe, +50/+100 puan, ders sonu zor kelime tekrarı, 10/10 kesin kelime kazanma ve önceki 12/12 gerçek tick'li yeni ders bot izi **değişmedi**.

| Test-first yeni davranış | Olumlu kanıt | Negatif/geri uyum kanıtı |
| --- | --- | --- |
| Satır + sütun bomba | İlk ↔, ikinci ↕; düşen parça yön değiştirebilir; sütunda temizlenmeyen komşu hücre korunur | İlk v1 `axis` alanı olmayan bomba ↔ geri gelir; harfe sahte `axis`, tanımsız yön kabul edilmez |
| Gerçek günler arası isteğe bağlı hafıza | Opt-in sonrası gerçek hedef kelime → **24 saat sonra** tekrar; 1/3/7/14/30 günlük seri, 5 ustalık seviyesi | Opt-out veri toplamaz; erken tekrar, geri çevrilen saat, sahte son tarih, yabancı kelime ve bozuk kayıt reddedilir |
| Kademeli ustalık haritası | EN/TR birbirinden bağımsız 15'er kelime, 5 bölge; kilit açıldığında sözlük açıklanır | Kilitli derslerin kelimeleri gösterilmez; yeniden açılan normal ders puanı takvimi hızlandırmaz |
| Gerçek tek-kelime geri çağırma | Ayrı gerçek `move/hardDrop` yoluyla sözlük kelimesi tamamlanınca due → sonraki aralık | Kesilen tekrar ustalık yazmaz, ana üç kelimelik `crystal-word-rain-v1` checkpoint yerinde kalır |
| Çevrimdışı okunuş ve 320px | 30 IPA/heceleme, TR/EN `aria-live`, 48px bomba/opt-in butonu, iki sütunlu still 2.5D ay taşı bahçesi | Sadece `localService` TTS; uzak/olmayan ses çalınmaz, metin geri dönüşü sürekli erişilebilir |

`crystal-word-mastery-v1` yalnız opt-in'de yazılır, mevcut kampanya/yıldız/altın/Android SAF yedeği değiştirilmedi. Cihaz saati **güvenilir sunucuya bağlı değildir**; ileri alınan saati kriptografik olarak kanıtlamak mümkün değil, geri saat erken tekrar kazandırmaz. Yarım kalan tek kelimelik SRS oturumu ana ders verisi kaybolmadan baştan açılır. Gerçek Android/TalkBack/yerel TTS/WebView/Kotlin APK/ses-görsel kalite **NOT_RUN**; bunlara bot PASS atfetme.

**Dondurulmuş sentetik kampanya referansları:** normal 684/696, özel 504/504, temkinli normal 168/174, temkinli özel 126/126, düşük beceri normal 88/116, özel 126/126, odak 13/60 tık ve 14/60 kaydırma. 44/58/79/86 combo2 ve 91 satır12 hedefleri aynı, önceki on Ay Tapınağı 50/50 ve on birinci 15/15. **İnsan başarısı değildir.** GitHub Actions hiç kullanılmadı; saatlik otomasyon ayarlarına dokunulmadı.
