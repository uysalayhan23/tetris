# Kristal Krallığı — Android Offline Puzzle Adventure

Özgün, reklam ve hesap gerektirmeyen, Android 8+ için 2.5D CGI hissi veren Tetris tabanlı macera oyununun **kaynak geliştirme sürümü**.

## Mevcut kod

- 7-bag, SRS dönüş, hold, ghost, score, combo, zaman adımlı düşüş, pozitif/negatif testleri bulunan bağımsız JS oyun motoru.
- 100 **parametrik** bölüm, beş bölge ve kademeli öğretici akış: combo 9, kristal 15, kilit 25, buz 35 ve özgün Işık Filizi 55. bölümde açılır. Yerel yıldız/altın, krallık geliştirme ve üç günlük görev.
- Gerçek blok mekanikleri: dolu satırlarda iki aşamada kırılan buz; bitişik yeni blokla açılan kilit; satır temizleyerek toplanan kristal; komşu yerleştirmeyle uyanan **Işık Filizi**.
- Krallığın her bölgesinde beş aşamalı çevrimdışı CSS restorasyon sahnesi (yol, bahçe/fenerler, çeşme, flama, taç ışığı), bölge önizlemesi ve hareketi azaltma desteği.
- Altı mobil ekran: ana menü, harita, oyun, krallık, görevler, ayarlar. Çevrimdışı JSON yedek aktarımı.
- Aktif oyunun parçalar, skor, Hold ve rastgele sıra durumu dahil yerel kontrol noktası; uygulama yeniden açılınca kaldığı yerden devam.
- İnternet izni olmayan Kotlin Android WebView kapsayıcı ve Android SAF yedekleme köprüsü.

## Test

```bash
node --test tests/*.cjs
```

Mevcut ortamda 33/33 Node testi başarılı: 100 bölümün şema/kurulum/hedef tutarlılığı, tüm özel-bulmaca bölümlerinde motor üzerinden kazanma ve negatif regresyon, kayıt/geri yükleme, sanal DOM ve eski WebView Canvas uyumluluğu. **Bu, tüm 100 bölümün gerçek oyuncular tarafından dengeli oynanabileceğinin veya Android cihaz ve tarayıcı görsel QA'nın kanıtı değildir.** Android SDK/Gradle bulunmadığından APK henüz derlenemedi. Derleme için [ANDROID_BUILD.md](ANDROID_BUILD.md) belgesini takip edin.

## Bilinen açık işler

- 100 bölümün tamamı elle tasarlanmış veya gerçek oyuncularla dengelenmiş değildir; görev hedefleri parametriktir.
- Özel bulmaca hedefleri için yapıcı motor testi vardır; farklı taş dizileri ve oyuncu davranışlarında 100 bölümün otomatik bot simülasyonu ve manuel QA hâlâ gereklidir.
- Türkçe metinler hazırdır; İngilizce seçeneğinin tüm ekranlara uygulanması tamamlanmadı.
- Gerçek Android APK, cihaz performansı, sesler ve haftalık etkinlikler henüz doğrulanmadı. Aktif oturum devamı kod ve sanal testlerde vardır; Android cihaz üzerinde doğrulanmalıdır.

## Geliştirme ve telif

Sabit konsept [docs/CREATIVE_DIRECTION.md](docs/CREATIVE_DIRECTION.md), genişletme promptu [docs/MASTER_PROMPT_TR.md](docs/MASTER_PROMPT_TR.md), sonraki adımlar [docs/NEXT_TASK.md](docs/NEXT_TASK.md). Ticari bulmaca oyunlarının tasarım varlıkları kullanılmadı. GitHub Actions veya workflow tanımı içermez.
