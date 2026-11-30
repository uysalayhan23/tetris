# Kristal Krallığı — Android Offline Puzzle Adventure

Özgün, reklam ve hesap gerektirmeyen, Android 8+ için 2.5D CGI hissi veren Tetris tabanlı macera oyununun **kaynak geliştirme sürümü**.

## Mevcut kod

- 7-bag, SRS dönüş, hold, ghost, score, combo, zaman adımlı düşüş, pozitif/negatif testleri bulunan bağımsız JS oyun motoru.
- 100 **parametrik** bölüm, beş bölge, yerel yıldız/altın/krallık geliştirme ve üç günlük görev.
- Gerçek blok mekanikleri: dolu satırlarda iki aşamada kırılan buz; bitişik yeni blokla açılan kilit; satır temizleyerek toplanan kristal.
- Altı mobil ekran: ana menü, harita, oyun, krallık, görevler, ayarlar. Çevrimdışı JSON yedek aktarımı.
- Aktif oyunun parçalar, skor, Hold ve rastgele sıra durumu dahil yerel kontrol noktası; uygulama yeniden açılınca kaldığı yerden devam.
- İnternet izni olmayan Kotlin Android WebView kapsayıcı ve Android SAF yedekleme köprüsü.

## Test

```bash
node --test tests/*.cjs
```

Mevcut ortamda 26/26 Node testi başarılı (oyun/veri, güvenli oturum yeniden yükleme ve sanal DOM arayüz akışı). Eski WebView Canvas API uyumluluğu test edilir. **Bu, Android cihaz veya tarayıcı görsel testinin yerine geçmez.** Android SDK/Gradle bulunmadığından APK henüz derlenemedi. Derleme için [ANDROID_BUILD.md](ANDROID_BUILD.md) belgesini takip edin.

## Bilinen açık işler

- 100 bölümün tamamı elle tasarlanmış veya gerçek oyuncularla dengelenmiş değildir; görev hedefleri parametriktir.
- Buz, kilit ve kristal senaryolarının tümü çözülürlük/oynanabilirlik için manuel QA gerektirir.
- Türkçe metinler hazırdır; İngilizce seçeneğinin tüm ekranlara uygulanması tamamlanmadı.
- Gerçek Android APK, cihaz performansı, sesler ve haftalık etkinlikler henüz doğrulanmadı. Aktif oturum devamı kod ve sanal testlerde vardır; Android cihaz üzerinde doğrulanmalıdır.

## Geliştirme ve telif

Sabit konsept [docs/CREATIVE_DIRECTION.md](docs/CREATIVE_DIRECTION.md), genişletme promptu [docs/MASTER_PROMPT_TR.md](docs/MASTER_PROMPT_TR.md), sonraki adımlar [docs/NEXT_TASK.md](docs/NEXT_TASK.md). Ticari bulmaca oyunlarının tasarım varlıkları kullanılmadı. GitHub Actions veya workflow tanımı içermez.
