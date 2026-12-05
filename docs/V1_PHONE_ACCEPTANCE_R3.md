# Telefon R3 — Bölüme göre özgün müzik

R2 kabul edilmiş 528 kaynaklı tree `000e76baa4d2696b8e72f195074c2a20b547d6c5` temel alındı. R2 otomatik Tetris geçişi, kalıcı ödül, 100. bölüm finali, kayıt şemaları ve içerik kaynakları değişmedi.

Sekiz özgün dört ölçülü MIDI nota motifi ve kök/beşli bas eşliği Web Audio osilatörleriyle çevrimdışı üretilir. Bölüm n için `(n-1)%8`: Kristal Şafağı (88), Orman Valsi (104), Buz Feneri (76), Kehribar Yolu (116), Ay Aynası (82), Prizma Dansı (124), Gümüş Rüzgâr (96), Kraliyet Finali (108 BPM). 9. bölümde döngü tekrar başlar. Her ardışık bölümde farklı tema seçilir. Eski ev/kelime/Ay Tapınağı ezgileri ve efektler korunur. Tema değişince eski zamanlayıcı ve planlanmış müzik sesleri iptal edilir; efektler bağımsızdır. Aynı sahne/bölümde komutlar temayı yeniden başlatmaz. Müzik kapatma, yüzde 0, gizli ekran ve kesintili AudioContext korunur. Fiziksel cihazda ses kalitesi henüz denenmedi.

Kanıt: yeni birim RED 1/4, GREEN; hedefli Node 248/248 (99 yeni gerçek motor/checkpoint sınırında müzik geçişi, eski R2 104 test, eski ses ve R1 korunum testleri dahil). Chromium R2 yerleşim 94/94; 0px kontrol kayması. Gerçek Chromium OfflineAudioContext 8/8 benzersiz, sıfır olmayan tam dört ölçü PCM kaydı, ölçülen tepe ve RMS değerleri render-audit.json içinde. WAV örnekleri uygulamanın gerçek ses üretim kodundan gelir; cihaz mikrofon kaydı değildir. Yeni tam Node regresyonu henüz çalıştırılmadı. R2 602/602 kanıtı tarihsel korunur.

Main aktarımı ve APK yok; yalnız R3 için açık tek seferlik APK izni ve kalan kabul kapıları sonrası expected-HEAD force:false, uzak blob doğrulaması, tek derleme ve imza doğrulaması. Yeni kapsam açma. Actions, Work, otomasyon değişikliği, yeni dal/PR ve force-push yok. KeNet karantinası ve TR5867/EN10000 sorular korunur.
