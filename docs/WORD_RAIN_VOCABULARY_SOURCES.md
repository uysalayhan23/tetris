# Kelime Yağmuru — doğrulanmış çevrimdışı öğretim sözlüğü

Son kaynak kontrolü: **2026-12-01**. Oyun sırasında ağ isteği, haricî sözlük veya çevrimiçi doğrulama **yoktur**; bütün sözcükler `app/src/main/assets/js/word-rain.js` içinde paketlenir.

## Yeni dersler: 4 ve 5

Her eşleşme Cambridge Learner's Dictionary'nin İngilizce–Türkçe madde sayfasındaki **isim** anlamına göre kontrol edildi. Türkçe oynanışta aynı kavram ters yönde (Türkçe hedef → İngilizce ipucu) gösterilir. Bu kaynak, Türkçe hedefe CEFR düzeyi atandığı anlamına gelmez. İlk üç dersteki 18 hedefin sırası ve yazımı değiştirilmedi.

| Dil | Kademe | Hedef | Anlam ipucu | Birincil sözlük maddesi |
| --- | --- | --- | --- | --- |
| EN | 4 | BREAD | EKMEK | [bread](https://dictionary.cambridge.org/dictionary/english-turkish/bread) |
| EN | 4 | HOUSE | EV | [house](https://dictionary.cambridge.org/dictionary/english-turkish/house) |
| EN | 4 | RIVER | NEHİR | [river](https://dictionary.cambridge.org/dictionary/english-turkish/river) |
| EN | 5 | GARDEN | BAHÇE | [garden](https://dictionary.cambridge.org/dictionary/english-turkish/garden) |
| EN | 5 | FLOWER | ÇİÇEK | [flower](https://dictionary.cambridge.org/dictionary/english-turkish/flower) |
| EN | 5 | ORANGE | PORTAKAL | [orange — meyve anlamı](https://dictionary.cambridge.org/dictionary/english-turkish/orange) |
| TR | 4 | DENİZ | SEA | [sea](https://dictionary.cambridge.org/dictionary/english-turkish/sea) |
| TR | 4 | BULUT | CLOUD | [cloud](https://dictionary.cambridge.org/dictionary/english-turkish/cloud) |
| TR | 4 | YAPRAK | LEAF | [leaf](https://dictionary.cambridge.org/dictionary/english-turkish/leaf) |
| TR | 5 | BAHÇE | GARDEN | [garden](https://dictionary.cambridge.org/dictionary/english-turkish/garden) |
| TR | 5 | YAĞMUR | RAIN | [rain — hava olayı anlamı](https://dictionary.cambridge.org/dictionary/english-turkish/rain) |
| TR | 5 | KELEBEK | BUTTERFLY | [butterfly](https://dictionary.cambridge.org/dictionary/english-turkish/butterfly) |

**Pedagojik referans:** British Council LearnEnglish, [A1–A2 Vocabulary](https://learnenglish.britishcouncil.org/vocabulary/a1-a2-vocabulary) ve [Nature 1](https://learnenglish.britishcouncil.org/vocabulary/a1-a2-vocabulary/nature-1). Bu listeler başlangıçtaki somut nesne ve doğa temasını destekler; Cambridge'nin `butterfly` maddesi ise **B1** olarak işaretlenmiştir. Dördüncü kademe ortalama beş-altı karakterli sık somut isimlere, beşinci kademe altı-yedi harfli kelimelere ve daha fazla yinelenen harfe geçer. Kelime uzunluğu **CEFR yeterliliği ölçümü değildir**; gerçek eğitimci ve oyuncu sınaması bekliyor.

## Oyunun test edilen öğrenme kuralları

- **5 × 3 × 2 = 30** sabit hedef; iki dilin ipuçları ayrı, yerel ve aksanlar kayıpsız (`İ`, `Ü`, `Ğ`, `Ç`). Yalnız soldan sağa veya yukarıdan aşağıya **bitişik** tam sözlük sözcüğü patlar; rastgele harf grupları ödül vermez.
- Bir hedef kelimeyi tamamlamak **harf sayısı × 100 puan** kazandırır; kesintisiz hedef serisi ikinci kelimeden itibaren **+50/+100** bonusu alır. Seri **3** ile sınırlıdır, bomba kullanıldığında sıfırlanır. Kelime yağmuru puanı kampanya altını/yıldızına aktarılmaz.
- **Bir kere kullanılan kurtarma bombası** hedefi çözmüş sayılmaz. Bombanın kullanıldığı hedef, esas üç kelimenin sonuna **bir kez daha** geri gelir; iki veya üç hedefte zorlanılırsa bağımsız tekrarlar sırayla gösterilir. Bu, ders-sonu hatırlama alıştırmasıdır; bilimsel olarak kalibre edilmiş günler arası aralıklı tekrar (SRS) **değildir**.
- Sürpriz bomba eşiği `max(7, hedefin harf sayısı + 1)`. Böylece yedi harfli `KELEBEK` için, hedefteki bütün yedi harfi yerleştirme şansı verilmeden bomba düşmez. Patlama yalnız iniş satırını siler; hedef/ödül üretmez.
- Düşme aralıkları 1–5. kademelerde **1600/1400/1200/1100/1000 ms**. İleri dersler 520 ms'lik zaman adımları ve kasıtlı yanlış yön dokunuşuyla deterministik botta sınanır. Bu **insan öğrenme başarısı** veya fiziksel Android/TalkBack testi değildir.
- Eski `crystal-word-rain-v1` checkpoint'leri yeni `combo`, `bestCombo`, `reviewDue` alanları yoksa sıfır/boş kabul edilir. Kampanya yedeği ve 100 bölüm veri biçimi etkilenmez. Bozuk tekrar listeleri, sahte bombalar ve sahte seriler reddedilir.

## Dışa açık sınırlar

Anlık genel sözlük araması, sesli telaffuz ve dilbilimsel tüm çekim/çoğul biçimleri bu sürümde yok. Kelimelerin elle doğrulanmış çevrimiçi **kaynakları geliştirme belgesidir**; oyuncunun cihazı çevrimdışı çalışır. Kullanıcıya okuma kolaylığı sunan `aria-live` kontrolleri mevcuttur, ancak 320px fiziksel telefon/WebView/TalkBack görsel-dokunsal QA ayrıca yapılmalıdır.
