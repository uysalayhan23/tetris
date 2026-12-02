# KD-05F — Gerçek İngilizce tanımlar, kelimeler ve metin alternatifleri

Taban main 195e0f746440e2cbf1c9c517af5541e2392f9bfe, tree 6afe881e33c3c3a2a4ff120591009a1d7e8f2d45. KD-05E iki ZIP SHA256 ve 151 kaynaklı Git tree eşleşti.

## Ürün ve veri
Yeni clue-content-v5: animal-definitions yalnız EN, mixed-v5 iki dil; 981 TR/1201 EN benzersiz cevap (TR aynı, EN +35). 55 İngilizce hayvan tanımı Open English WordNet noun.animal.yaml blob d8cb28bd753726e17f55de23276359654af993fc ile synset, üye ve tanım eşleşmesi; CC BY 4.0 ve Princeton WordNet atfı/lisansı assets/licenses/kd05f-NOTICE.txt. Tanımlar kaynak metnidir, bağımsız taksonomi veya tekil dilsel cevap garantisi yok. Türkçe arayüzde İngilizceye özel tanım kategorisi gösterilmez; yeni Türkçe sözlük tanımları ve genel tarih, bağımsız spor/sanat metin paketleri açık. 106 CLDR kısa ad/anahtar sözcük kaydı 106/106 kaynak eşleşmesi; eski görsel metin alternatifi 74/189 TR, 92/195 EN. Veri dosyası blob c5feb2d79a16c802a12f904217ff214f7104f5fe bağımsız kaynak üretimiyle birebir eşleşti. Eski kategori ve kayıtlar sabit; metin alternatifi gösterimi kayıt değiştirmez. CLDR çağrışımları tanım değildir. Tüm görsel alternatifleri tamamlanmadı.
40/40 FreeDict yeni çift doğrulandı, cw-v4 havuzu 644/dil, eski cw-v1/v2/v3 ve Word Rain/Hunt/SRS değişmedi. Genel kelime hedefi 5000+/dil, soru 10000+/dil açık. Yeni içerik için kaynak lisansı, aileye uygunluk ve dilsel denetim devam edecek.

## Kanıt
RED 0/3 -> GREEN 3/3. 16 İngilizce tanım bulmacası ve 8 yeni fill-in uzman bulmaca çözüm/restore testinde PASS. 544/544 bağımsız eski motor create/hint/restore JSON byte eşitliği. Taze Node 402/402, Chromium 25 eski grup 2216/2216 + yeni 36/36 = 2252/2252, Kotlin/JVM 18/18, JS 21/21, Python 4/4, toplam 2697/2697. Bütün eski grup exit kodları 0. Yeni tarayıcı testinin ilk koşusunda ayarlar dil değiştirme ile kapandığı için test betiği zaman aşımına uğradı; ayarlar yeniden açılarak 36/36 geçti. Mevcut ana kontrol koordinatları ve kayıtları değişmedi. Android SDK, APK, fiziksel WebView/IME/TalkBack/glif kabulü NOT_RUN.

## Sıradaki görev
KD-05G: Türkçe lisanslı tanım verisi ve büyük ölçekli EN/TR gerçek tanım paketleri, genel tarih, ayrı spor/sanat metin soruları; kalan görsel metin alternatifleri, soru/kelime hedefleri. KD-06 güvenli isteğe bağlı HTTPS güncelleme, KD-07 genel yedek, QA-24 ses iptali ve fiziksel Android kabul açık. Work, Actions, APK, branch, PR, force-push yok; otomasyon değişmez; yalnız mevcut main, expected-HEAD force:false, [skip ci].
