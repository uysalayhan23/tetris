# KD-05E — Metin ipuçları ve bilim tarihi

Taban main b10d8d6d2ceede0bb252b219124ef74e2820461c, tree 3dbcf224ee58c8081c00ddcc04f1bd4178ed5fb5. KD-05D iki ZIP SHA256 eşleşti; 146 kaynaklı yerel tree aynı.

## Ürün ve veri
Yeni clue-content-v4: associations (51 TR/54 EN CLDR çağrışımı), culture-visual (29 TR/22 EN mevcut spor ve sanat görsellerinin ayrı birleşik kategorisi), science-history (29 TR/31 EN kaynak keşifçi soyadı), mixed-v4 (981 TR/1166 EN benzersiz cevap, +53/+52). Eski kategoriler ve kataloglar sabit. 105 dil bazlı kısa ad ve seçili anahtar sözcük kaydı CLDR 47 EN blob fd488e04cdf11278fad0b92ab6f14d620bc0a70b ve TR blob 8d55ca997c15f5b11f095d19a3670c21a93da851 ile 105/105 eşleşti. 31 atom numarası ve discovered_by kaydı Periodic-Table-JSON blob f3ff22f80731a29e13de119db1c6576941bf8a2e ile 31/31 eşleşti. Veri blob 7e98aed5cab001ff4de95f30283d238cc102ccca yerel/uzak birebir. Lisans bildirimi assets/licenses/kd05e-NOTICE.txt; Unicode-3.0 ve CC BY-SA 3.0 önceki lisansları korundu. Çağrışımlar tam sözlük tanımı değildir; alternatif anlamlar mümkün. Bilim tarihi kaynak veri atfını sorar, kesin keşif önceliği iddiası değildir. Genel tarih, bağımsız spor ve sanat metin paketleri henüz yok. Genel kelime havuzu 604/dil değişmedi.

## Erişilebilirlik
Metin ipuçları düğmesi yalnız görsel soru bulunan oturumlarda görünür. Eski görsel katalogda 27/189 TR ve 33/195 EN kaynaklı metin alternatifi. Alternatifi olan soru düğmesine aria-label eklenir; metin modunda liste ve seçili soru değişir, kayıt değişmez. Alternatifi olmayanlarda açık uyarı ve eski görsel korunur; tam görsel olmayan kategori seçilebilir. Tercih yalnız çalışma oturumunda saklanır. Fiziksel Android glif, IME ve TalkBack kabulü yapılmadı. Tüm görseller için eşdeğer erişim henüz yok.

## Gerçek kanıt
RED 0/3 -> GREEN 3/3; 96 yeni tam çözülen ve geri yüklenen bulmaca. Node 399/399, Chromium 25 grup 2216/2216 (yeni 52/52), Kotlin/JVM 18/18, JS 20/20, Python 4/4; toplam 2657. Bütün grup çıkış kodları 0. Bağımsız eski motor karşılaştırması 344/344 üretim, ipucu veya restore JSON byte eşitliği. İki viewport x iki dilde eski görsel kayıt, metin geçişi, eksik alternatif, metin kategorisi, eski Word Rain kaydı ve kontrol koordinatları doğrulandı. APK, Android SDK derleme ve fiziksel kabul NOT_RUN.

## Sıradaki görev
KD-05F: daha büyük lisanslı gerçek metin tanım ve genel tarih, bağımsız spor/sanat paketleri; eski görsel alternatiflerinin kalanını tamamla; 10000+ soru/dil ve 5000+ genel kelime/dil hedefleri açık. İçerik kalitesi için kaynak, lisans, doğru yazım, aileye uygunluk ve belirsizlik denetimi. KD-06 güvenli isteğe bağlı HTTPS güncelleme, KD-07 genel yedek, QA-24 ses iptali ve fiziksel Android kabul açık. Yalnız mevcut main, expected-HEAD force:false, [skip ci]. Work, Actions, APK, branch, PR, force-push yok; otomasyon değişmez.
