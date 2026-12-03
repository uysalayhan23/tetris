# KD-05M — Genel bilgi ve doğa, çekimli cevap kalite kapısı

Taban canlı main edb0ffc5a309ba6bfa52cfa466a5a5e9902f0aaf, tree 0f5ceaff3b8e7eca4f526d28cad172e514c3a0b2, parent 27fc3ea54aa7b8f417004468c4320355ec204023. KD-05L arşivleri f35e4d036311d2ee7591123e6b4cbe70afa92645e13940971ae30675d2ce21c3 / 906721fecc6e35ba482c1a1ddd1ccc1e0e3c879f5dc37731c1e81ac57b158445, CRC PASS, 196 kaynak tree eşit, kanıt 95/95 iç SHA256. Otomasyon get 404, değiştirilmedi.

## Ürün
knowledge-nature-definitions / mixed-v12, clue-content-v12; cw-v11. 118 TR / 39 EN yeni kaynaklı tanım; 1655 TR /1550 EN karma, 1203 TR /914 EN genel kelime. 164 adaydan altı benzer ipucu (eylül, haziran, mart, mayıs, ekim, kasım) ve bir mevcut cevap (mimari) çıkarıldı. Eski kataloglar append-only. Görsel TR189/189, EN195/195. CSS, kampanya, Word Rain/Avı, SRS, yedek, ses, Android kabuğu değişmedi.

## Kaynak
KeNet bilim_wordnet.xml d1c9f42a0fb80f560b2ab1c254908c6bcdeddccf CC BY-SA4.0, OEWN noun.plant.yaml e6567cb9c02c6b3fac510da2775d4140fcd1df2a CC BY4.0 ve Princeton WordNet. 157/157 kayıt yeniden sorgulandı, yerel/uzak FNV-1a TR b99b13de EN 5ddb9b13 eşleşti (kriptografik kanıt değil). Seçki SHA256 407cd94abf47719c385b3847286f076353d724b7b34d067264bd2d8acd8b9f79. Lisans bildirimi bağımsız hak denetimi değildir. Tek dilli tanımlar, karşılıklı çeviri değildir.

## Kalite kapısı
`tools/build_lexical_pack.py` yeni M sürümü sınırlı tam-token çekim denetimi: NFC ve Türkçe büyük harf, PÇTK yumuşaması (NK->NG dahil), seçilmiş ünlü düşmesi, sınırlı iyelik/hal ekleri; İngilizce Y->IES/IED, seçilmiş F/FE->VES ve düzensiz biçimler. Tam kök çözümleyici değildir, tüm türetmeleri kapsamaz; eski doğrudan substring denetimi ayrı ve değişmez. K/L üretim çıktıları korunur. L benzer ipucu kapısı .75 eşiği korunur. `python tools/build_lexical_pack.py tools/kd05m-reviewed.tsv 407cd94abf47719c385b3847286f076353d724b7b34d067264bd2d8acd8b9f79 app/src/main/assets/js/clue-data-kd05m.js --version M` yeniden üretim komutu. `tests/test_lexical_inflection.py` yeni seçim ve mixed-v11 karşısında kalite kapısını zorunlu kılar. Kaynak anlam kalitesi ve tekil doğru cevap bağımsız uzman kabulüne açıktır.

## Kabul
Ürün RED 3/7 -> GREEN 7/7. Çekim denetimi RED altı başarısız test -> GREEN 6/6 -> 8/8. Node443/443, Chromium2536/2536 (33 grup, yeni 36/36), Kotlin/JVM18/18 test doubles, JS28/28, Python31/31, toplam3056/3056; 39/39 süreç exit0 ve 28 JS sözdizimi kontrolü. 79 grup 1264/1264 eski kayıt SHA256 fixture, ayrı KD-05L ağacına karşı 3792/3792 doğrudan JSON byte karşılaştırması. 384/384 görsel kapsam. Yeni Chromium dört mobil/dil kombinasyonunda 0px kontrol kayması. mixed-v12 128/128 üretim, restore, yanlış sürüm denetimi; yerel medyan25.78ms, p95 67.57ms, maksimum91.55ms (eşzamanlı yük, fiziksel Android değil). Fiziksel Android/IME/WebView/TalkBack/TTS/APK ve bağımsız dil uzmanı kabulü NOT_RUN.

## Sonraki iş
KD-05N: daha büyük doğrulanabilir TR/EN içerik, kök/çekim yanlış pozitifleri ve özellikle kısa kelimelerin substring politikası, büyük havuzun çözülebilirliği. Eski kataloglar dondurulmuş, 1264 eski kayıt, 384/384 görsel, 0px kontrol kayması ve 3056 regresyon korunur. KD-06 güvenli HTTPS içerik güncellemesi, KD-07 öğrenme yedeği, QA-24 ses iptali, fiziksel Android açık. Work/Actions/APK/branch/PR/force-push yok; yalnız mevcut main expected-HEAD force:false [skip ci]. Otomasyonu değiştirme.
