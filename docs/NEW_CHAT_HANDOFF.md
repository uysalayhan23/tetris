# Yeni Sohbet Devri — Kristal Krallığı

Tarih: 2026-11-30. Önceki scratch çalışma alanı otomatik temizlendiği ve önceki yerel commit GitHub'a gönderilemediği için proje yeniden kuruldu. Güncel kaynaklar bu paketin içindedir. Yetkili repo `uysalayhan23/tetris`, yalnız `main`; GitHub Actions, workflow düzenlemesi, force-push, yeni dal/PR yok.

Sabit estetik: ay ışıklı krallık, özgün 2.5D CGI, hafif lacivert/turkuaz/leylak palet, çevrimdışı, reklam/hesap yok. Altı ekran ve Kotlin Android WebView kabuğu oluşturuldu. 100 parametrik bölüm, beş bölge; satır, skor, combo, kristal, iki aşamalı buz ve komşu blokla kilit açma hedefleri mevcut. JSON kayıt/yedek, altın/yıldız, krallık dekorasyonu ve günlük görevler mevcut.

Test-first kanıtları: oyun motoru RED modül yok → 13 GREEN, ilerleme RED modül yok → 8 GREEN, entegre sanal DOM/asset testi 2 GREEN; toplam `node --test tests/*.cjs` 23/23 PASS. Bu testler gerçek Android APK, cihaz ve Chromium görsel QA için PASS sayılmamalı. Gradle/SDK yerel ortamda yok; APK NOT_RUN.

Sıradaki: gerçek Gradle Android derlemesi ve cihaz offline QA; buzun iki-hit davranışı ve kilit yakınlık kuralı için 100 seviyeli çözülürlük/dengelenme çalışması; tüm İngilizce metinler; aktif oturum kaydı; animasyon/ses optimizasyonu. `docs/NEXT_TASK.md` incele. Güncel dosyaları silmeden test-first ilerle, kalıcı kaynak ZIP yedeğini her kilometre taşında yenile.
