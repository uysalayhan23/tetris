# Kelime Yağmuru — günler arası ustalık, çift eksenli bomba ve çevrimdışı okunuş

Sürüm: 2026-12-01, `main`. Kampanyadan bağımsız, reklamsız, ağ izni gerektirmeyen isteğe bağlı öğrenme yan modu.

## Açık kullanıcı rızası ve gerçek zaman

- **Günlük tekrarı aç** düğmesi başlangıçta kapalıdır. Açılmadığında sözcük çalışma geçmişi tutulmaz. Kapatıldığında geçmiş silinmez ama yeni başarı/tekrar yazılmaz. Ayrı `crystal-word-mastery-v1` JSON alanında `version:1`, `enabled`, `records.en/tr` tutulur. Eski `crystal-word-rain-v1` ana ders kaydı ve kampanya yedekleme şeması değişmez.
- Bir sözcük **ilk defa gerçek yatay/dikey patlama ile** tamamlandığında ustalık 1 olur ve 24 saat sonraya tekrar planlanır. Eski dersleri tekrar oynamak **bekleme süresini kısaltmaz**. İlerleme için ayrı **Bugünkü tekrar** düğmesine basıp ilgili sözcüğü gerçek düşen harflerle yeniden oluşturmak gerekir; kayıp/yarım bırakma/erken tekrar puan getirmez.
- Ustalık **1–5**; sıradaki aralıklar **1, 3, 7, 14, 30 × 24 saat**. Beşinci düzeyde otuz günlük tekrar devam eder. `Date.now()` üzerinden saat/milisaniye hesaplanır; ağ saati sorgulanmaz, kullanıcının saati ileri alınırsa güvenilir sunucu doğrulaması olmadığı için takvim manipülasyonu tamamen önlenemez. Geri alınan saat ve henüz gelmemiş tarih ödül vermez.
- Her dil için 15 sözcüklük **beş evreli Ustalık Bahçesi** bulunur. Her evre 3 gerçek hedef ve ustalık/tekrar simgeleri gösterir. Kilitli evrelerin cevapları haritada açıklanmaz; sözcükleri öğrenmek için normal kademe açılmalıdır. Bir kelime `level >= 3` olduğunda **usta** sayılır. TR ve EN birbirinden bağımsızdır.
- Bir tekrar oturumu ana ders `checkpoint`'inin üzerine **asla yazmaz**. Tek kelimelik alıştırma sıradan `CrystalWordRain` düşme/gravity/bomba eşleştirme motorunu kullanır; önceden kaydedilmiş üç kelimelik ders kaldığı yerden geri gelir. Kesilen tekrar hedefi beklemede kalır ve baştan yeniden başlanabilir; tek kelimelik **ara checkpoint henüz saklanmıyor**.

## İki farklı bomba, tek parça

1. Yedi sonuçsuz harften (`KELEBEK` gibi uzunlarda `max(7,harf sayısı+1)`) sonra **tek** düşen bomba gelir. İlk kazanılan bomba geçmiş kayıtlarla uyumlu **↔ satır bombası**, ikinci varsayılan **↕ sütun bombası**; daha sonrakiler sırayla değişir.
2. Bomba düşerken görünen **48px+ “Bomba yönünü değiştir”** düğmesi veya yukarı ok tuşu ile istenen tip seçilebilir. Satır tipi bulunduğu yatay çizgiyi, sütun tipi bulunduğu dikey çizgiyi siler. Yerçekimi diğer sütunları korur; yalnız gerçek sözcük kelime hedefi sayılır. Bomba seriyi sıfırlar ve zor sözcüğü normal dersin sonuna bir kez daha koyar.
3. `active.axis:'row'|'column'` yalnız bomba üzerinde geçerlidir; sahte/bozuk yönler reddedilir. Eski `version:1` kayıtta bomba `axis` alanı yoksa **row** kabul edilir. Bu işlem var olan bomba sayısını, oyunun toplam 100 bölümünü veya Ay Tapınağı mekaniklerini değiştirmez.

## Erişilebilir çevrimdışı okunuş

- 30 hedefin tamamına ait paketlenmiş `word-pronunciation.js` ipuçları: İngilizce için **Birleşik Krallık odaklı IPA yazımı**, Türkçe için **heceleyerek okuma yardımı**. IPA, heceleme, ses kaydının yerine birebir geçmez; dil öğrenimi için destekleyici bir metindir. Referans örnekleri: [Cambridge WATER](https://dictionary.cambridge.org/pronunciation/english/water), [ORANGE](https://dictionary.cambridge.org/pronunciation/english/orange), [GARDEN](https://dictionary.cambridge.org/pronunciation/english/garden).
- Düğmeye basıldığında önce cihazdan bağımsız **yazılı okunuş** görünür. Android WebView gerçekten `speechSynthesis` sağlıyor ve seçilen sesin `localService === true` özelliği varsa yalnız o **yerel ses** çalınır. Uzak/kimliği belirsiz sesler çağrılmaz, dosya indirilmez, internete geçilmez. Ses bulunmazsa açıklayıcı metin ve TalkBack'e uygun `aria-live` mesajı görünür. Gerçek Android sisteminin bu API'yi desteklediği henüz cihazda test edilmedi.
- Bomba yönü yalnız renk değildir: `↔ / ↕` simgesi, görsel buton, Canvas işareti, TR/EN metin ve ekran okuyucu cümlesi birlikte değişir. Ustalık 0–5 sayısal/simgesel metindir; ana kontroller 56px, yeni yön/günlük tekrar butonları **48px**, 320px Ustalık Bahçesi iki sütuna sarılır. Kademe 4 aynalı kemer ve kademe 5 sedef tacı statiktir; animasyon/harici doku yükü yoktur.

## Doğrulama ve kalan cihaz işi

- Programatik test: geri uyumlu v1 bomba/normal ders kayıtları; pozitif satır/sütun temizleme, eksen değiştirme, dikey komşu koruması, sahte bomba reddi; 1/3/7/14/30 günlük olumlu/erken/geri saat olumsuzları; iki dilde bağımsız 15 sözcük ve opt-in; gerçek tek sözcüklük düşen harf ile tarih ilerleme, kesilen tekrarda ödül oluşmama; çevrimdışı metin ve yalnız localService ses; 320px sanal DOM/TalkBack etiketi.
- **Gerçek Android cihazda** WebView, yerel TTS sesleri, 320px, TalkBack, renk kontrastı, kontrol sırası, çift eksenli bomba hissi ve gerçek insanın 1–30 günlük tekrar sonuçları hâlâ **NOT_RUN**. Sözlük kaynakları için ayrıca [WORD_RAIN_VOCABULARY_SOURCES.md](WORD_RAIN_VOCABULARY_SOURCES.md) dosyasına bakın.
