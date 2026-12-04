# V1.0 toplu kaynak alımı — 2026-12-03

Bu aşama mevcut oyun kataloglarını veya Android varlıklarını değiştirmez. KD-05T katalog entegrasyonu kaynak tree `730f9e9a3993f9882c647b25828073053ab699b0` korunur. Önceki 12966 kaynak oluşumu ve 12965 benzersiz ledger kaydı değişmeden saklanır.

## Sabit ham paket

Library `libfile_6d5a123499e88191be935f8c7ce1b93a`, `KristalKralligi-V1-KeNet-OEWN-Tam-Ham-Kaynak.zip`, 16394679 bayt, SHA256 `8dacccddc613d8720dabd0aae5ae75271d81339ddfc41a3a025da7f85275e1bf`.

Yerel yeniden doğrulama: ZIP CRC 85/85, SHA256SUMS 84/84, paket içi upstream tree ve Git blob hesaplaması 79/79. Bu yeni uzak Git sorgusu değildir. KeNet 53785634 bayt; OEWN 73 YAML; toplam sözlük baytları 100163148. KeNet commit `89fee78195cac782010655cf1d04bae800c83fa5`; OEWN commit `9b6aca775ae10ad3d2dc9956e8ad42a4ce1e076b`.

## Çalıştırma

Python 3 + PyYAML (yerel 6.0.3). Girdi: ham ZIP, eski ledger, dondurulmuş katalog baseline. Çıktı dizini önceden mevcut olmamalıdır.

```sh
python tools/v1_full_intake.py RAW.zip PRIOR/ledger.json baseline.json NEW_OUTPUT
python -m unittest discover -s tests -p 'test_*.py' -v
```

Araç önce bütün arşivi doğrular. WN-LMF'de lemma, sense ve synset üyeliğinin karşılıklı eşleşmesini ve POS tutarlılığını kontrol eder. OEWN'de 45 synset YAML dosyası işlenir; 27 entry YAML ve 1 frames YAML doğrulanır ancak tanım girdisi değildir. Eski ledger satırları yeniden değerlendirilmeden aynen öne alınır; yeni satırlar ayrı kalite ve lisans durumuyla eklenir. Mevcut 3–8 harf sınırı, tek kelime, yakın ipucu, cevap sızıntısı, kısa ipucu, tekrar ve kaynak kimliği kuralları korunur. Aday sırası filtre sonucunu etkileyebilir; bu semantik kalite ispatı değildir.

## Sonuç

KeNet 78327 synset, 110259 lexical entry ve sense link; üye/sense eşleşme hatası ve dangling sense 0. OEWN 107535 synset. 117942 çıkarılmış oluşum, 7685 eski satır tekrarı, 110257 yeni benzersiz satır, toplam 123222 benzersiz satır. Yeni TR 17496 inceleme/30892 ret; EN 20340 inceleme/41529 ret. Toplam 43165 inceleme adayı. Yeni onay/yayın 0.

Önceki gerçek yerel ledger'daki 12965 kararın tamamı pending. Tarihsel devirde bildirilen 114 ön onay/16 ret bu dosyada bulunmuyor; bu ayrı karar kaynağının kurtarılması açık. Hiçbir karar uydurulmaz. `license-hold` tüm yeni KeNet satırları için zorunlu; önceden dağıtıma hazırlanmış KeNet kökenli oyun kayıtları da ayrı lisans denetimi gerektirir. OEWN `notice-required`: CC BY 4.0 + Princeton bildirimleri korunarak ayrı yayın kabulü gerekir. Export bu aşamada daima kapalı. Yeni registry, tarihsel araçların global kaynak sözlüğünü kalıcı değiştirmez. Eski `release_lexical_batch.py` yeni genişletilmiş registry biçimini doğrudan kabul eden yayın aracı değildir.

İlk çalıştırmada OEWN manifestindeki KeNet'e özgü tekrar alanlarının bulunmaması hata verdi; düzeltme yalnız mevcut alanların varsa eşitliğini ve her durumda tree pinini zorunlu tutar. Yeni 12 hedefli test ve tam Python 129/129. Yeni Node/Chromium/Kotlin/Android kabulü çalıştırılmadı; önceki kabul tarihsel. Oyun dosyaları byte düzeyinde değişmedi. Actions, Work ve uzak yazma kullanılmadı. RELEASE_BLOCKED.
