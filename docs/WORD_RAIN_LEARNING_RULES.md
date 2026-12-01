# Kelime Yağmuru — günler arası ustalık, Ay Prizması ve çevrimdışı okunuş

Sürüm: 2026-12-01, `main`. Kampanyadan bağımsız, reklamsız, ağ izni gerektirmeyen isteğe bağlı öğrenme yan modu.

## Açık kullanıcı rızası ve gerçek zaman

- **Günlük tekrarı aç** düğmesi başlangıçta kapalıdır. Açılmadığında sözcük çalışma geçmişi tutulmaz. Kapatıldığında geçmiş silinmez ama yeni başarı/tekrar yazılmaz. Ayrı `crystal-word-mastery-v1` JSON alanında `version:1`, `enabled`, `records.en/tr` tutulur. Eski `crystal-word-rain-v1` ana ders kaydı ve kampanya yedekleme şeması değişmez.
- Bir sözcük **ilk defa gerçek yatay/dikey patlama ile** tamamlandığında ustalık 1 olur ve 24 saat sonraya tekrar planlanır. Eski dersleri tekrar oynamak **bekleme süresini kısaltmaz**. İlerleme için ayrı **Bugünkü tekrar** düğmesine basıp ilgili sözcüğü gerçek düşen harflerle yeniden oluşturmak gerekir; kayıp/yarım bırakma/erken tekrar puan getirmez.
- Ustalık **1–5**; sıradaki aralıklar **1, 3, 7, 14, 30 × 24 saat**. Beşinci düzeyde otuz günlük tekrar devam eder. `Date.now()` üzerinden saat/milisaniye hesaplanır; ağ saati sorgulanmaz, kullanıcının saati ileri alınırsa güvenilir sunucu doğrulaması olmadığı için takvim manipülasyonu tamamen önlenemez. Geri alınan saat ve henüz gelmemiş tarih ödül vermez.
- Her dil için 15 sözcüklük **beş evreli Ustalık Bahçesi** bulunur. Her evre 3 gerçek hedef ve ustalık/tekrar simgeleri gösterir. Kilitli evrelerin cevapları haritada açıklanmaz; sözcükleri öğrenmek için normal kademe açılmalıdır. Bir kelime `level >= 3` olduğunda **usta** sayılır. TR ve EN birbirinden bağımsızdır.
- Bir tekrar oturumu ana ders `checkpoint`'inin üzerine **asla yazmaz**. Tek kelimelik alıştırma sıradan `CrystalWordRain` düşme/gravity/bomba eşleştirme motorunu kullanır; önceden kaydedilmiş üç kelimelik ders kaldığı yerden geri gelir. Yarım kalan alıştırma **ayrı** `crystal-word-review-v1` anahtarına en son gerçek tahta/harf konumuyla kaydedilir; uygulama yeniden açıldığında **Yarım kalan tekrarı sürdür** aynı oyunu yeniden yükler. Uyuşmayan dil, hedef, kademe veya bozuk checkpoint sürdürülmez, güvenli taze tekrar başlar. Gerçek doğru cevapla tamamlandığında geçici kayıt silinir. Bu alan eski `crystal-word-rain-v1`, `crystal-word-mastery-v1` ve kampanya save yapısını değiştirmez.

## Ay taşı öğrenme görevleri ve rozetleri

- İsteğe bağlı günlük öğrenme açıksa telefonun **yerel takvim günü** içinde iki yeni **doğru kurulmuş** sözcük ve bir **vadesi gerçekten gelmiş ve doğru kurulmuş** sözcük tekrarı ayrı görevdir. Yeni gün gelince o günün sayaçları sıfıra iner; eski kelime ustalığı sıfırlanmaz. Erken tekrar, yanlış harf veya yalnız oynama görev ilerletmez. Cihaz saati çevrimdışı olduğu için mutlak manipülasyon önleme garantisi yoktur.
- **İlk Işık** (en az bir öğrenilen sözcük), **Üçlü Çiçek** (üç sözcük), **Hafıza Feneri** (en az bir tamamlanmış aralıklı tekrar), **Ustalık Tacı** (bir kademenin üç sözcüğü ustalık ≥3) rozetleri ayrı kazanım kaydı uydurmadan mevcut doğrulanmış SRS geçmişinden hesaplanır. Her dilin ilerlemesi bağımsızdır. Bunlar **altın, enerji veya kampanya ödülü vermez**; günleri atlama teşviki oluşturmaz.

## Üç bomba yönü, tek parça

1. Yedi sonuçsuz harften (`KELEBEK` gibi uzunlarda `max(7,harf sayısı+1)`) sonra **tek** düşen bomba gelir. İlk kazanılan bomba geçmiş kayıtlarla uyumlu **↔ satır bombası**, ikinci varsayılan **↕ sütun bombası**; her üçüncü bomba özgün **✣ Ay Prizması** seçeneğini taşır (6., 9. vb.). Diğerlerinin satır/sütun varsayılanı eskisi gibi kalır.
2. Bomba düşerken görünen **48px+ “Bomba yönünü değiştir”** düğmesi veya yukarı ok tuşuyla yön seçilir. İlk iki kurtarmada ↔/↕ arasında geçilir; her üçüncü kurtarmada ✣→↔→↕→✣ döngüsü açılır. Prizma **bulunduğu tek satır ve tek sütunu birlikte** temizler, fiziksel harfler düşmeye devam eder. Yalnız gerçek sözlük sözcüğü hedef sayılır. Tüm bomba türleri seriyi sıfırlar ve zor sözcüğü normal ders sonuna geri getirir.
3. `active.axis:'row'|'column'|'cross'` yalnız bomba üzerinde geçerlidir; `cross` ancak kazanılmış bomba sırası üçe bölünüyorsa açılır. Sahte/bozuk yönler reddedilir. Eski `version:1` bombada `axis` yoksa **row** kabul edilir; bu yeni alan için sürüm kırıcı migrasyon gerekmez. Bu işlem kampanyanın 100 bölümünü veya Ay Tapınağı mekaniklerini değiştirmez.

### Prizma Yankısı — doğruluğu ödüllendiren kısa zincir

- ✣ Ay Prizması bombası **gerçekten düşürülüp patlatılınca** `prismEcho` penceresi açılır. Pencere o anda hedeflenen kelimenin harf sayısı kadar sonraki harf kilidi süresince geçerlidir (en çok yedi). Harflerle gerçek bir **hedef sözcük** tamamlanırsa standart puanın üstüne **bir kez +80** Kelime Yağmuru puanı eklenir; boşuna düşürülen her harf bir hakkı tüketir. Diğer bomba türleri, hedef dışı sözcükler ve yalnızca bir bomba patlaması bu bonusu kazanmaz. Yeni bomba zinciri birikmez; yeniden sıfırlanır. Bu puan kampanya altınına, SRS ustalığına veya günlük öğrenme görevine dönüşmez.
- `prismEcho` değeri bağımsız `crystal-word-rain-v1` v1 checkpoint'ine geriye uyumlu isteğe bağlı alan olarak girer. Eski kayıtlar `0` ile açılır; negatif, uzunluk sınırını aşan, bomba geçmişi olmadan sahte veya geçersiz tipe sahip pencere reddedilir. Gerçek düşüşlerden kazanılan pencere, uygulama yeniden açılınca aynı sayıda kalır. Görsel pencere bilgisi her hakkı **TR/EN metin + `aria-live`** olarak gösterir; hafif ve statik sedef çerçeve kullanılır.

### Öğrenmeyle gelişen bahçe ve sıradaki tekrar

- İsteğe bağlı günler arası hafızaya katılan kullanıcının gerçek `records` tarihleri değerlendirilerek yalnız **öğrendiği sözcüklerin** sıradaki `dueAt` anı bulunur. Geçmiş tarihli tekrar `bugün`, ileri tarihli olanlar yukarı yuvarlanmış saat/gün olarak gösterilir; henüz öğrenilmeyen/kilitli sözcük açıklanmaz. Kullanıcı tekrarı kapatırsa bildirim durur ama kaydı korunur.
- Ustalık Bahçesi'nin hâli artık sadece seçilen oyun kademesine bağlı değildir: aynı dilde **0**, **1–2**, **3–5** ve **6+** gerçekten öğrenilen kelime için dört hareketsiz sedef ışık düzeyi vardır. Bu bir reklam/ödül sistemi değildir, ağır Canvas animasyonu ve uzaktan sprite içermez.

## Erişilebilir çevrimdışı okunuş

- 30 hedefin tamamına ait paketlenmiş `word-pronunciation.js` ipuçları: İngilizce için **Birleşik Krallık odaklı IPA yazımı**, Türkçe için **heceleyerek okuma yardımı**. IPA, heceleme, ses kaydının yerine birebir geçmez; dil öğrenimi için destekleyici bir metindir. Referans örnekleri: [Cambridge WATER](https://dictionary.cambridge.org/pronunciation/english/water), [ORANGE](https://dictionary.cambridge.org/pronunciation/english/orange), [GARDEN](https://dictionary.cambridge.org/pronunciation/english/garden).
- Düğmeye basıldığında önce cihazdan bağımsız **yazılı okunuş** görünür. Android WebView gerçekten `speechSynthesis` sağlıyor ve seçilen sesin `localService === true` özelliği varsa yalnız o **yerel ses** çalınır. Uzak/kimliği belirsiz sesler çağrılmaz, dosya indirilmez, internete geçilmez. Ses bulunmazsa açıklayıcı metin ve TalkBack'e uygun `aria-live` mesajı görünür. Gerçek Android sisteminin bu API'yi desteklediği henüz cihazda test edilmedi.
- Bomba yönü yalnız renk değildir: `↔ / ↕ / ✣` simgesi, görsel buton, Canvas işareti, TR/EN metin ve ekran okuyucu cümlesi birlikte değişir. Yankı penceresi de ayrı `aria-live` alanına sahiptir. Ustalık 0–5 sayısal/simgesel metindir; ana kontroller 56px, yeni yön/günlük tekrar butonları **48px**, 320px Ustalık Bahçesi iki sütuna sarılır. Kademe 4 aynalı kemer ve kademe 5 sedef tacı statiktir; animasyon/harici doku yükü yoktur.

## Doğrulama ve kalan cihaz işi

- Programatik test: geri uyumlu v1 bomba/normal ders kayıtları; pozitif ↔/↕/✣ temizleme, eksen değiştirme, dikey komşu koruması, erken/sahte prizma reddi; 1/3/7/14/30 günlük olumlu/erken/geri saat olumsuzları; iki dilde bağımsız 15 sözcük ve opt-in; gerçek tek sözcüklük düşen harf ile tarih ilerleme; yarım tekrarın **uygulama yeniden açılarak** aynı konumdan sürdürülmesi ve bitince otomatik silinmesi; günlük görevlerin negatif/pozitif ve gün sınırı; çevrimdışı metin ve yalnız localService ses; 320px sanal DOM/erişilebilir etiket.
- **Gerçek Android cihazda** WebView, yerel TTS sesleri, 320px, TalkBack, renk kontrastı, kontrol sırası, çift eksenli bomba hissi ve gerçek insanın 1–30 günlük tekrar sonuçları hâlâ **NOT_RUN**. Sözlük kaynakları için ayrıca [WORD_RAIN_VOCABULARY_SOURCES.md](WORD_RAIN_VOCABULARY_SOURCES.md) dosyasına bakın.
