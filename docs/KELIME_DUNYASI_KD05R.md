# KD-05R — Doğrulanmış upstream taşıyıcısı, bilgi ve eşya

Taban main `921a07c27d1421416f3befb0d5eb974f68d5e0b1`, tree `5f0d19a542518ff1fde689e2b7b5c8abca4b87f4` (239 dosya). KD-05Q kaynak/kanıt arşivlerinin SHA256 ve yerel Git tree doğrulaması yapıldı. Otomasyon get 404; otomasyona müdahale edilmedi.

## İçerik ve kaynak
289 aday, 223 otomatik inceleme adayı, 66 otomatik ret, 37 editoryal ret; 186 seçili tanım (96 TR, 90 EN). `clue-content-v17`, `knowledge-objects-definitions`, `mixed-v17`: 2058 TR, 1804 EN karma cevap; `cw-v16`: 1581 TR, 1145 EN genel kelime. Önceki kataloglar append-only, eski sıralamalar sabit. 384/384 görsel metin. K–Q üretici çıktıları korunur, L–P kalite kapıları sürer; yeni substring istisnası yok. Seçki uzman onayı, genel semantik kanıtı ya da çeviri listesi değildir.

- KeNet aile_wordnet.xml a7290489899ee0aad11415b0000bef31bc127e03 (67), bilim_wordnet.xml d1c9f42a0fb80f560b2ab1c254908c6bcdeddccf (29), CC BY-SA4.0; yayıncı README aff213e4ac4521a10161518ad86f9d772d9f25ab.
- OEWN noun.artifact.yaml 493ec752ee834eac68903128aa613db6bce7710b (88), noun.motive.yaml 3a7a6d7a50e075c21fcac10cd70691f1ee0d353d (2), CC BY4.0 ve Princeton WordNet; LICENSE.md fe4d1dce8109caa7016fca97f48e49a9ced36ad4. Lisans bildirimleri bağımsız hak denetimi değildir.
- Bağımsız connector tekrar sorgusu: 186/186 kaynak kimliği, cevap, tanım eşleşti; dört blob pin eşit. `kd05r-NOTICE.txt` atıfları içerir. TSV SHA256 `77f3346a18a0cd7b975d9b2cabe9a87c2defed8462063b9f7c947ddfb99bac4d`.
- Üretim: `python tools/build_lexical_pack.py tools/kd05r-reviewed.tsv 77f3346a18a0cd7b975d9b2cabe9a87c2defed8462063b9f7c947ddfb99bac4d app/src/main/assets/js/clue-data-kd05r.js --version R`.

## Tam ham kaynak taşıma
`tools/upstream_carrier.py`: sıralı, kanonik Base64 JSONL parçaları, byte sınırı, SHA256, sabitlenmiş Git blob SHA1, tam eşleşme sonrası atomik ve münhasır hedef oluşturma. Ağ erişimi ya da otomatik yayın yok. Gerçek RED 0/8 → GREEN 8/8. Tam `noun.motive.yaml` 8704 bayt, Git blob 3a7a6d7a50e075c21fcac10cd70691f1ee0d353d, SHA256 dfd14947d951ae0979831bae3ee623cc149bcccec8b2da3dd1cf703b148ad707. Gerçek yerel bulk CLI 23 aday, 12 inceleme kuyruğu, 11 ret; kuyruk yayın değildir. Kanıtta manifest, JSONL, ham dosya ve çıktı. Büyük aile/bilim XML ve artifact YAML tam yerel taşıması henüz çözülmedi; seçkiler connector alıntılarından, bağımsız tekrar sorgusu eşit. DNS döngüsü yok.

## Kabul
Ürün RED 2/6 → GREEN 6/6, genişletilmiş 7/7. Node479/479; Chromium2716/2716 (38 grup, yeni36/36); Python84/84; Kotlin/JVM18/18 test doubles; JS33/33; toplam3330/3330, 53/53 süreç exit0. Bağımsız eski Q ağacından 109 grup, 1744/1744 kayıt, 5232/5232 doğrudan JSON byte karşılaştırması, önceki 103 grup fixture eşit. Görsel metin 384/384; dört mobil/dil kombinasyonunda 0px kontrol kayması. mixed-v17 128/128 üretim/restore/yanlış sürüm; medyan43.88ms, p95 96.95ms, max175.04ms eşzamanlı yerel yük. 289 aday/3676 eski kayıtta kabul/ret listesi indeksli ve yeniden indeksleme yöntemi arasında birebir eşit: 0.592537s vs 19.263262s, 32.5098x. Q 34.35x eski ölçüm korunur, genel hız garantisi değil. İlk uzun karşılaştırma ve test komutu süre sınırına takıldı; checkpoint/grup bazlı tamamlandı. Fiziksel Android kabulü değildir.

Sonraki KD-05S: büyük gerçek upstream dosyalarının tamamı için parçalı taşıma, içerik ölçeği ve bağımsız eğitsel/semantik kalite. 5000+ genel kelime/dil ve 10000+ soru/dil hedefleri açık. KD-06/KD-07, QA-24, fiziksel Android/IME/WebView/TalkBack/TTS/APK NOT_RUN. Work/Actions/APK/yeni dal/PR/force-push yok; yalnız main expected-HEAD force:false [skip ci].
