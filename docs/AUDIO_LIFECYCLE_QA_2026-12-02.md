# QA-23 — Ses yaşam döngüsü ve güvenli geri dönüş

## Taban ve kaynak doğrulaması
- main: `94ebbfe37682c0214e1a14a61b7b7b469b19af8f`
- tree: `ff6106d19a2cbaae4abb26f2f777fe58d644f427`
- parent: `d1522a9742f473e5563db29ba9642d5ec2c635b0`
- QA-22 tam kaynak SHA256: `e50dd7e188ad5ea65fdf03e14f49193e7ece67e6d393d8ead19af16987ab0532`
- QA-22 kanıt SHA256: `a98466f8002c879c81c1b38bd5c3b7a28a3d1d23d0f98111c7f2a1cd1c592cf2`
- Arşivler SHA256 ve 94 dosyalı bağımsız Git tree ile eşleşti. Otomasyon aktif; ayarları değiştirilmedi.

## Onarım
- app.js: gizli belge müzik zamanlayıcısını başlatmaz. Görünürlük dönüşünde müzik tercihi ve ekran sahnesi eşitlenir. İlk gerçek etkileşimden önce ses bağlamı oluşturulmaz.
- audio.js: yalnız mevcut bağlam askıya alındığında veya kesintiye uğradığında resume denenir. Tek zamanlayıcı korunur. Bağlamın saati donmuşsa ambient phrase atlanır; reddedilen resume ses kuyruğunu şişirmez.
- test-first: app-lifecycle-flow.test.cjs içinde iki yeni test ve audio.test.cjs içinde iki yeni test. Gerçek modüller, kontrollü görünürlük, zamanlayıcı ve AudioContext taklitleri kullanıldı. Önceki testler silinmedi.

## Son adayın taze sonuçları
- App RED 8/10 → GREEN 10/10. Audio RED 2/4 → GREEN 4/4. Birleşik GREEN 14/14.
- Node 355/355, Chromium 1098/1098 (15 grup), Kotlin/JVM 18/18, JS 11/11. Toplam 1482 kontrol; sıfır regresyon hatası.
- Ana Tetris ve Kelime Yağmuru kontrol geometrileri önceki testlerle aynı. HTML/CSS, motor, native, kayıt şeması, workflow ve içerikler değişmedi.
- Son aday kod blobları: app.js `91a9dcc98f1b829246dae20ddf377ac9931b873f`, audio.js `137fcbbb23a2fa15715a734873582cd9a911f5f6`, app-lifecycle-flow.test.cjs `1d0d5826615e62b0a1582c612586b197e814f283`, audio.test.cjs `a5041667e1cfb47f0dd22f32a92ae22ca6a89b54`.

## Açık kabul kapıları
- Yerel Node 22.16.0, Chromium 144.0.7559.96, JDK 21.0.12.1, Kotlin 1.9.0. JDK17, Gradle8.9, SDK35, adb, sdkmanager ve emülatör eksik/doğrulanmadı. Google, Gradle ve GitHub dağıtım sunucularına DNS çözümlemesi yok.
- Gerçek Android derleme, fiziksel WebView/SAF/TalkBack/TTS/ses, cihaz yaşam döngüsü ve APK NOT_RUN. Taklit testleri fiziksel sesin yeniden başlaması garantisi değildir. Resume asenkron tamamlanırsa sonraki müzik aralığına kadar beklenebilir; önceden zamanlanmış notaların hemen iptali ayrıca test edilmelidir.
- Yeni hedefli uzun oyun, kayıt-yeniden açılış ve SRS gün değişimi testleri sonraki kapsamdır; eski regresyonlar taze PASS.
- Bu tur Actions 0; depoda 2 tarihsel çalışma, 10 hak üzerinden tahmini 8 kalan; hesap genelinde kesin bütçe doğrulanmadı. APK, branch, PR, force-push yok. Saatlik otomasyon değişmez.
- Teslim yalnız test edilmiş ağacın uzak tree/blob doğrulaması ve expected-HEAD force:false [skip ci] ile yapılır. Güncel main ve tam kaynak/kanıt ZIP SHA256 değerleri ayrı teslim manifestinde bulunmalıdır.

## Sıradaki görev
QA-23 açık kabul kapılarına devam et. Önce canlı main ve kalıcı devir belgelerini kontrol et; gereksiz başlangıç döngüsü yerine somut RED→onarım→GREEN→tam regresyon gerçekleştir. 355 Node, 1098 Chromium, 18 Kotlin/JVM, 11 JS, sabit kontroller ve tüm ürün kurallarını koru. Android araç zinciri için güvenilir kaynakları araştır; gerekli ve doğrulanmış kalan bütçe dahilinde Actions kullanılabilir, APK yasak. Otomasyonu değiştirme. Yalnız main; teslim ZIP, SHA256, kanıt, yeni devir promptu ve Devam Et butonu ver.
