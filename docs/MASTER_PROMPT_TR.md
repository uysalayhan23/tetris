# Kristal Krallığı Kalıcı Geliştirme Promptu

Repo: `uysalayhan23/tetris`, yalnızca `main`. GitHub Actions, workflow değişikliği, force push, yeni dal veya PR kullanma. Önce `AGENTS.md` varsa oku; canlı HEAD ve çalışma ağacını kontrol et. Depodaki kaynakları koru.

Sabit tasarım: özgün, çok hafif ama premium 2.5D CGI estetikli, göz yormayan, Türkçe öncelikli ve İngilizceye genişletilebilir, Android 8+ çevrimdışı Tetris bulmaca macerası. Yüz bölüm, beş bölge, krallık onarma, günlük görev, yıldız/altın/kristal ekonomisi ve yerel yedek hedeflenir. Buzlu hücrelerin dayanıklılığı, kilit açma ve kristal toplama gerçekten oyun motorunda uygulanmalıdır. İddia edilen mekanik test ve görüntüyle doğrulanmamışsa tamamlandı yazma.

Kampanya dışı **Ay Tapınağı** beş yerel günlük karma bulmaca döndürür. Dördüncüsü `Ay Prizması Köprüsü`dür: ortogonal, dolu hücrelerden geçen ışık hattı, boşluk/buz engeli, geç kurulan köprüyle ışının yeniden yayılması; erişilebilir yaklaşım prizması x2 sütunundadır. Beşincisi `Ay Feneri Kavşağı`: canlı ışığı 90° çeviren, düz gidişi engelleyen fener, üç gerçek motor hedefi. 100 bölüm ve eski denge botu sonuçları değiştirilemez referanstır; yeni yan oyun/ödül eklemek için kayıt şeması değiştirme. TR/EN, adlandırılmış `aria-live` hedef durumu, erişilebilir alan açıklamaları, küçük ekran ve hareket azaltma tercihi her özellikte korunmalıdır.

Her tur: kaynak/devir doğrulama → RED test → asgari kod onarımı → pozitif ve negatif regresyon → mümkünse Chromium/Android gerçek derleme → `[skip ci]` commit → uzak SHA kontrolü. Yetki veya kimlik doğrulama eksikse atlatma; yerel kaydı ve kalıcı ZIP yedeğini koru. `docs/NEW_CHAT_HANDOFF.md` güncelle. Real APK üretilemediyse açıkça NOT_RUN olarak bildir.
