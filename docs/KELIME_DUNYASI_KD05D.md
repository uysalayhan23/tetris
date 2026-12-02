# KD-05D — Kaynaklı görsel ipuçları

Taban main 5aa8f37e6635eea99fbad4109136c66a910cf4de, tree 441ca5b39e397c2b2ef6e42ca84846072ce7ae59. 141 kaynak blobu. KD-05C arşiv SHA256 ve yeniden oluşturulan taban tree eşleşti.

## Ürün ve kaynak
Yeni clue-content-v3 kategorileri: nature (doğa görseli), visual (doğa, spor, sanat, günlük yaşam görselleri), mixed-v3 (bütün kategoriler, cevap bazında tekilleştirme). Önceki yedi kategori, veri ve kayıt sürümleri aynen korunur. 229 seçilmiş Unicode CLDR 47 emoji kısa adı kaydı; EN blob fd488e04cdf11278fad0b92ab6f14d620bc0a70b, TR blob 8d55ca997c15f5b11f095d19a3670c21a93da851. Yerel veri blobu ab8c9e7abbb47eebaaa32394e36815e92d1ca80c, bağımsız kaynak dönüşümüyle birebir eşleşti. Unicode-3.0 atıf ve mevcut tam lisans Android assets içinde. Kullanıcıya emoji ve harf sayısı gösterilir; istenen yanıt CLDR kısa adıdır, eşanlamlıların tamamı veya bilimsel tür tanımı değildir. Doğa 82 TR/94 EN, görsel karma 189 TR/195 EN, tüm karma 928 TR/1114 EN benzersiz cevap (+189/+193). Spor ve sanat şimdilik görsel karma içindedir, bağımsız kategori ve tarih metin soruları açık. Genel kelime havuzu 604/dil olarak kaldı; yeni görsel cevaplar genel sözlük artışı sayılmaz. Eski Android sürümlerinde emoji glif desteği, fiziksel IME/TalkBack ve görsel sorular için erişilebilir eşdeğer ipucu henüz kabul edilmedi.

## Gerçek test
RED 1/3 -> GREEN 3/3; 96 yeni bulmaca tam çözüm ve restore. Eski kaynak ile 336/336 eski bulmaca üretim, ipucu ve restore JSON byte eşitliği. Node 396/396, Chromium 24 grup 2164/2164 (yeni 144/144), Kotlin/JVM 18/18, JS 19/19, Python 4/4; toplam 2601 kontrol, bütün exit kodları 0. Eski Word Rain kaydı ve ana kontrol rayları değişmedi. Fiziksel Android ve APK NOT_RUN.

## Sonraki görev
KD-05E kaynaklı metin tanımları ve tarih, spor, sanat için ayrı zengin soru paketleri; 10000+ soru/dil ve 5000+ genel kelime/dil hedefleri açık. Görsel sorularda eski Android glif desteği ve erişilebilir metin alternatifi; KD-06 isteğe bağlı HTTPS güncelleme, KD-07 genel yedek, QA-24 ses iptali ve fiziksel kabul açık. Work, Actions, APK, yeni branch/PR ve force-push yok; otomasyon değişmez; yalnız mevcut main, expected-HEAD force:false, [skip ci].
