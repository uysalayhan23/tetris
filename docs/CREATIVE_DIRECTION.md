# Kristal Krallığı — Sabit Konsept

Kendine özgü, bütünüyle çevrimdışı Android blok-bulmaca macerası. Gardenscapes ve Royal Kingdom yalnızca ilerleme/üretim kalitesi ilhamıdır; telifli karakter, müzik, illüstrasyon veya marka kopyalanmaz.

**Görsel dünya:** Ay ışığında parlayan bahçeler, cam kristaller, altın işlemeli saray, yüzen adalar, yumuşak CGI hissi veren hafif 2.5D CSS/canvas görselleri. Palet: gece laciverti `#101830`, leylak `#6655ce`, ay turkuazı `#68cfc3`, krem `#f6ead3`, altın `#e5b967`. Oyun alanı her zaman dekorun önündedir. Düşük hareket seçeneği vardır.

**Beş bölge:** Ayışığı Bahçeleri (1–20), Kristal Ormanı (21–40), Bulut Kalesi (41–60), Yıldız Limanı (61–80), Işık Sarayı (81–100).

**Oyun omurgası:** 7-bag/SRS/hold/ghost, kısa bölümler, adil yıldız/ödül sistemi, altınla bölge onarma, yerel günlük görevler, çevrimdışı yedek. Buz iki satır temizleme darbesiyle kırılır; kilitler bitişik blok yerleşimiyle açılır. Bunlar fizik kurallarıdır, dekoratif metin değildir.

**Etik:** Hesap, reklam, ödeme, enerji beklemesi veya internet izni yok. 100 bölüm parametrik bir temel; gerçek cihazda oynanabilirlik/dengesi ayrıca test edilmelidir.

**Ay Tapınağı (günlük yan macera):** Alaca ay küresi ve yumuşak sedef gölgeleri taşıyan, günlere göre dönen yedi özgün karma-mekanik bulmaca. Buz+kilit, filiz+kilit, kristal+filiz, prizma+kilit, prizma+fener+kilit, prizma+fener+filiz zinciri+kilit veya prizma+çift ayna+filiz+kilit birlikte tamamlanır. Bu oyun modu kampanya kaydını değiştirmez; tüketilebilir bilet, reklam, çevrimiçi saat veya ödeme gerektirmez. 44/58/79/86. combo bölümleri üç peş peşe satır temizleme gerektirir; 91. bölümün görevi uzun **12 satır**dır. Ay Rehberi ve adlandırılmış combo sayaçları iki hedefi doğru anlatır. Üçüncü restorasyon evresinde hareketsiz kemer, sonraki evrelerde yıldız izleri, aynalı kemer ve fener ışığı vardır; 320px ekranlarda kontrol alanı önceliklidir.

**Ay Prizması Köprüsü (dördüncü yan bulmaca):** İçi ay sedefi, dışı turkuaz kesimli bir `◇` prizma yalnız kenar komşusu taş yerleştirmesiyle uyanır. Işık, dört ana yönde kesintisiz katı hücre yolu izler; buz ve boşluk kesicidir, kilit veya uyuyan filiz yol üzerindeyse etkileşir. Yeni taş köprü tamamladığında daha önce uyanan prizma tekrar yayılır. Çizgi, hafif sabit Canvas ışığıyla gösterilir; kıpırdayan partikül ya da dış doku dosyası yoktur.

**Ay Feneri Kavşağı (beşinci yan bulmaca):** Aynı prizmatik ışığın ulaştığı sedef-altın `◈` fener, ışını 90° döndürerek iki yana dağıtır; düz yönde iletmez. Gözle görülen ışık yolu, motorun kazanmaya esas aldığı gerçek kesintisiz hücreleri kullanır. Sol köşeden kolayca erişilen prizma, yanlış dokunan düşük becerili oyuncunun erken başarısızlığını azaltırken iki adımlı köprü sırasını korur. Renk dışında fener sembolü, TR/EN ayrı hedef seslendirmesi ve hareketsiz sıcak yansıma bulunur.

**Ay Feneri Bahçesi (altıncı yan bulmaca):** Sedef kemer köprüsü kurulduğunda prizma ışığı Ay Feneri'nde yukarı döner; dikey dolu hücreler boyunca iki uyuyan filizi zincirleme uyandırıp bir kilidi açar. Dört bağımsız gerçek hedef ve aldatıcı düz hat bulunur. Yeni sprite veya ağır parçacık yoktur; mevcut `✿`, `◇`, `◈` anlatı simgeleri birleşir. Yatay kaydırma eşikleri cihazda çizilen gerçek hücre genişliğine kalibre edilir, uzun yukarı HOLD eşiği güvenlik için sabit kalır.

**Ay Aynası Yankısı (yedinci yan bulmaca):** İki eğik sedef ayna ışığı fenerden farklı olarak yalnız **bir** yöne çevirir: ilk `╱` aynası doğuya gelen ışığı kuzeye, ikinci `╱` aynası kuzeye gelen ışığı doğuya kırar. Karşı tarafta filizlerin oluşturduğu geçit ve uzak kilit dört farklı mühür hedefiyle doğrulanır (bir prizma, iki ayna, iki çiçek, bir kilit); alt koridordaki kilit aldatıcıdır. `╲` yönlü ayna motor düzeyinde ayrıca negatif/pozitif ışın testine sahiptir. Buz ve boşluk ışını fiziksel olarak keser; Canvas aynı gerçek yolu çizer. Küçük ekran TR/EN dört hedefli `aria-live` durum, eğik çizgi lejandı, dördüncü evrede hareketsiz 2.5D aynalı kemer, 91. uzun satırda kule yüksekliği/tehlike mesajı kullanılır. Başka ürünlerin görselleri kopyalanmaz; ağır doku/animasyon/harici indirme yoktur.
