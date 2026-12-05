/* Bilingual, network-free UI vocabulary; save format stays language-neutral. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalI18n=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const pairs={
    'brand':['Bulmaca+','Bulmaca+'],
    'brand.part1':['Bulmaca','Bulmaca'],
    'brand.part2':['+','+'],
    'back':['Ana menü','Main menu'],
    'home.eyebrow':['OYUNUNU SEÇ · BULMACA+','CHOOSE YOUR GAME · BULMACA+'],
    'home.legacyEyebrow':['BÜYÜLÜ BİR BULMACA MACERASI','A MAGICAL PUZZLE ADVENTURE'],
    'home.title':['On beş oyun.','Fifteen games.'],
    'home.title2':['Tek uygulama.','One app.'],
    'home.description':['Blokları düşür, kelimeleri oluştur, bul veya yerleştir.','Drop blocks, spell, find, or fill in words.'],
    'home.modeTetris':['Tetris Macerası','Tetris Adventure'],
    'home.modeWords':['Kelime Yağmuru','Word Rain'],
    'home.wordsProgress':['EN {en}/5 · TR {tr}/5 · Öğrenmeye devam','EN {en}/5 · TR {tr}/5 · Keep learning'],
    'home.modeChoose':['Oyun modu seçimi','Choose a game mode'],
    'home.continue':['MACERAYA DEVAM ET','CONTINUE ADVENTURE'],
    'home.levels':['Bölümler','Levels'],
    'home.levelsHint':['Macera yolu','Adventure trail'],
    'home.kingdom':['Krallığım','My Kingdom'],
    'home.kingdomHint':['Yeni bir dünya','A new world'],
    'home.quests':['Görevler','Quests'],
    'home.questsHint':['Ödüller seni bekler','Rewards await'],
    'home.settings':['Ayarlar','Settings'],
    'home.settingsHint':['Keyfine göre oyna','Make it yours'],
    'home.offline':['✦ İnternet gerektirmez · Reklamsız macera','✦ Fully offline · No ads'],
    'home.waiting':['Bölüm {n} seni bekliyor','Level {n} awaits'],
    'home.resume':['Kaldığın oyundan devam et','Resume your saved game'],
    'words.title':['Kelime Yağmuru','Word Rain'],
    'words.home':['Kelime Yağmuru','Word Rain'],
    'words.eyebrow':['SÖZCÜK BAHÇESİ ✧','WORD GARDEN ✧'],
    'words.subtitle':['Harfleri düşür, kelimeyi oluştur, ışıkla patlat!','Drop letters, spell words, and watch them burst into light!'],
    'words.practice':['EN / TR · Düşen harflerden kelimeler kur','EN / TR · Build words from falling letters'],
    'words.english':['İngilizce','English'],
    'words.turkish':['Türkçe','Turkish'],
    'words.language':['Kelime dili','Word language'],
    'words.stage':['Kademe','Stage'],
    'words.clue':['İPUCU · ANLAMI','CLUE · MEANING'],
    'words.spellClue':['OLUŞTURULACAK KELİME','WORD TO SPELL'],
    'words.modeTitle':['Oyun dili modu','Word display mode'],
    'words.modeMono':['Tek dil · kelime oluştur','Single language · spell'],
    'words.modeBilingual':['İki dil · öğren','Two languages · learn'],
    'words.modeSaveFailed':['Dil modu kaydedilemedi; mevcut oyun korunuyor.','Display mode could not be saved; your current game is preserved.'],
    'words.hidden':['HEDEF KELİME','TARGET WORD'],
    'words.next':['SONRAKİ','NEXT'],
    'words.falling':['DÜŞEN','FALLING'],
    'words.progress':['{n} / {total}','{n} / {total}'],
    'words.combo':['Seri {n} · en iyi {best}','Combo {n} · best {best}'],
    'words.reviewDue':['Tekrar {n} bekliyor','{n} review due'],
    'words.reviewing':['✧ Zorlandığın sözcüğü tekrar kur.','✧ Spell the tricky word again to remember it.'],
    'words.score':['PUAN','SCORE'],
    'words.bomb':['BOMBA','BOMB'],
    'words.bombReady':['Sürpriz bomba hazır! Bir satırı temizlemek için bırak.','Surprise bomb ready! Drop it to clear one row.'],
    'words.bombUsed':['Bomba satır {n} üzerinde patladı!','Bomb cleared row {n}!'],
    'words.bombRow':['↔ Satır bombası','↔ Row bomb'],
    'words.bombColumn':['↕ Sütun bombası','↕ Column bomb'],
    'words.bombPrism':['✣ Prizma bombası','✣ Prism bomb'],
    'words.bombPreviewRow':['✧ Ay İzi: {n}. satırdan {count} harf temizlenecek.','✧ Moon Trace: row {n} will clear {count} letters.'],
    'words.bombPreviewColumn':['✧ Ay İzi: {n}. sütundan {count} harf temizlenecek.','✧ Moon Trace: column {n} will clear {count} letters.'],
    'words.bombPreviewCross':['✣ Ay İzi: {row}. satır ve {column}. sütundan {count} harf temizlenecek.','✣ Moon Trace: row {row} and column {column} will clear {count} letters.'],
    'words.bloomHorizontal':['✦ Ay Çiçeği: yatay hedefi tamamlamak için bu harfi bırak.','✦ Moon Bloom: horizontal target completes when you drop this letter.'],
    'words.bloomVertical':['✦ Ay Çiçeği: dikey hedefi tamamlamak için bu harfi bırak.','✦ Moon Bloom: vertical target completes when you drop this letter.'],
    'words.bloomCross':['✣ İkiz Ay Çiçeği: yatay ve dikey ışık yollarını birlikte tamamlamak için bırak.','✣ Twin Moon Bloom: drop to complete the horizontal and vertical light paths together.'],
    'words.bridgeHorizontal':['✧ Ay Sözcük Köprüsü: yatay {n}/{total} harf hazır; devamını oluştur.','✧ Moon Word Bridge: horizontal {n}/{total} letters in place; keep building.'],
    'words.bridgeVertical':['✧ Ay Sözcük Köprüsü: dikey {n}/{total} harf hazır; devamını oluştur.','✧ Moon Word Bridge: vertical {n}/{total} letters in place; keep building.'],
    'words.bridgeCross':['✣ İkiz Ay Köprüsü: yatay ve dikey {n}/{total} harflik iki doğru yol kesişiyor; devam et.','✣ Twin Moon Bridge: horizontal and vertical {n}/{total} letter paths meet; keep building.'],
    'words.bridgeAsymmetric':['✣ Ay Prizması Dokuması: yatay {h}/{total}, dikey {v}/{total} gerçek harf kesişti; iki yolu da tamamla.','✣ Moon Prism Loom: horizontal {h}/{total} and vertical {v}/{total} real letters meet; finish both paths.'],
    'words.sequenceComplete':['✧ Sıralı Ay Işığı: bu harfi bırakınca sıradaki harf {column}. sütunda hedefi tamamlayabilir.','✧ Moon Sequence: after this drop, the next letter can finish the target in column {column}.'],
    'words.sequenceExtend':['✧ Sıralı Ay Işığı: bu harften sonra sıradaki harf {column}. sütunda yolu {n}/{total} harfe uzatabilir.','✧ Moon Sequence: after this drop, the next letter can extend the path to {n}/{total} in column {column}.'],
    'words.axisHorizontal':['yatay','horizontal'],
    'words.axisVertical':['dikey','vertical'],
    'words.sequenceChoices':['✣ İkiz Ay Rotası: {first}. sütun {firstAxis}, {second}. sütun {secondAxis}; {n}/{total}. İki yol da mümkün, sen seç!','✣ Twin Moon Route: column {first} {firstAxis}, column {second} {secondAxis}; {n}/{total}. Both paths work—choose!'],
    'words.chainComplete':['✦ Ay Takımyıldızı: bu harften sonra {second}. sütun, ardından {third}. sütun; {n}/{total} tamamlanabilir. Üç hamle de senin!','✦ Moon Constellation: after this drop, column {second}, then column {third}; {n}/{total} can finish. You make all three moves!'],
    'words.chainExtend':['✦ Ay Takımyıldızı: bu harften sonra {second}. sütun, ardından {third}. sütun; yol {n}/{total} uzayabilir.','✦ Moon Constellation: after this drop, column {second}, then column {third}; path can reach {n}/{total}.'],
    'words.chainChoices':['✣ Çift Takımyıldız: {firstNext}→{firstLast} {firstAxis} veya {secondNext}→{secondLast} {secondAxis}; {n}/{total}. Seçim sende!','✣ Twin Constellation: {firstNext}→{firstLast} {firstAxis} or {secondNext}→{secondLast} {secondAxis}; {n}/{total}. Choose your path!'],
    'words.chainChoicesExtend':['✣ Açık Takımyıldız: {firstNext}→{firstLast} {firstAxis} veya {secondNext}→{secondLast} {secondAxis}; {n}/{total}. Henüz bitmedi!','✣ Open Constellation: {firstNext}→{firstLast} {firstAxis} or {secondNext}→{secondLast} {secondAxis}; {n}/{total}. Not yet complete!'],
    'words.bombSwitch':['↔ / ↕ / ✣ Bomba yönünü değiştir','↔ / ↕ / ✣ Switch bomb direction'],
    'words.bombColumnUsed':['Bomba sütun {n} üzerinde patladı!','Bomb cleared column {n}!'],
    'words.bombPrismUsed':['Ay Prizması satır {row} ve sütun {column} çizgilerini temizledi!','Moon Prism cleared row {row} and column {column}!'],
    'words.found':['✦ {word} = {meaning} · kelime tamamlandı!','✦ {word} = {meaning} · word complete!'],
    'words.foundFork':['✣ {word} = {meaning} · İkiz Ay Çiçeği +{fork} puan, toplam {points}!','✣ {word} = {meaning} · Twin Moon Bloom +{fork} points, total {points}!'],
    'words.foundCombo':['✦ {word} = {meaning} · seri {combo}: +{bonus} bonus!','✦ {word} = {meaning} · combo {combo}: +{bonus} bonus!'],
    'words.foundEcho':['✦ {word} = {meaning} · Ay Prizması Yankısı +{echo} puan!','✦ {word} = {meaning} · Moon Prism Echo +{echo} points!'],
    'words.foundWeave':['✣ {word} = {meaning} · Dikey Çift Işın! +{echo} Yankı ve +{weave} Dokuma puanı!','✣ {word} = {meaning} · Vertical Moon Weave! +{echo} Echo and +{weave} Weave points!'],
    'words.weaveRelay':['✧ Ay Dokuması Rölesi: sıradaki ipucundaki kelimeyi yatay kur, +60 puan!','✧ Moon Weave Relay: spell the next clue word horizontally for +60 points!'],
    'words.foundRelay':['✧ {word} = {meaning} · Ay Dokuması Rölesi +{relay} puan!','✧ {word} = {meaning} · Moon Weave Relay +{relay} points!'],
    'words.weaveBridge':['✦ Ay Dokuması Üçlü Kapı: sıradaki ipucundaki kelimeyi dikey kur, +30 puan!','✦ Moon Weave Gate: spell the next clue word vertically for +30 points!'],
    'words.foundBridge':['✦ {word} = {meaning} · Ay Dokuması Üçlü Kapı +{bridge} puan!','✦ {word} = {meaning} · Moon Weave Gate +{bridge} points!'],
    'words.prismEcho':['✣ Ay Prizması Yankısı: {n} harf içinde yatay +80; dikey Çift Işın +120 puan!','✣ Moon Prism Echo: within {n} letters, horizontal +80 or vertical Moon Weave +120 points!'],
    'words.finished':['Tur tamamlandı!','Round complete!'],
    'words.legacyRound':['Eski tur korunuyor; yeni veya yeniden başlatılan tur 50 sözcük.','Legacy round preserved; new or restarted rounds have 50 words.'],
    'words.pronNoGuide':['Bu kelime için henüz yazılı okunuş yok.','Written pronunciation not yet available for this word.'],
    'words.lost':['Tahta doldu. Kelimeleri yeniden deneyebilirsin.','The board filled up. Try the words again.'],
    'words.restart':['↻ Tekrar','↻ Restart'],
    'words.nextStage':['✧ Sonraki kademe','✧ Next stage'],
    'words.hint':['✦ İpucu','✦ Hint'],
    'words.hintOff':['Ay Feneri ipucu kapalı. İlk harfi göstermek için dokun.','Moon Lantern hint is off. Tap to show the first letter.'],
    'words.hintOne':['Ay Feneri 1/3: ilk harf görünüyor. Sonraki ipucunu aç.','Moon Lantern 1/3: first letter visible. Tap for the next hint.'],
    'words.hintTwo':['Ay Feneri 2/3: ilk ve son harf görünüyor. Sonraki ipucunu aç.','Moon Lantern 2/3: first and last letters visible. Tap for the next hint.'],
    'words.hintThree':['Ay Feneri 3/3: tam kelime görünüyor. Yeniden dokunup gizle.','Moon Lantern 3/3: full word visible. Tap again to hide.'],
    'words.left':['Harf sola','Letter left'],
    'words.right':['Harf sağa','Letter right'],
    'words.down':['Harf aşağı','Letter down'],
    'words.drop':['Harfi bırak','Drop letter'],
    'words.board':['Kelime Yağmuru harf tahtası','Word Rain letter board'],
    'words.column':['Sütun {n}','Column {n}'],
    'words.intro':['Yan yana veya alt alta doğru kelimeyi oluştur.','Complete a word horizontally or vertically.'],
    'words.note':['7 sonuçsuz harften sonra tek satırlık sürpriz bomba düşer · İlerlemen yerel ve ayrıdır.','After seven unmatched letters, a surprise bomb clears one row · Progress stays offline and separate.'],
    'words.bombNote':['{n} sonuçsuz harften sonra satır/sütun, üçüncü bombada ✣ Ay Prizması · Çevrimdışı kayıt.','After {n} unmatched letters comes a row/column bomb; every third earns a ✣ Moon Prism · Offline saves.'],
    'words.masteryToggleOn':['Günlük tekrarı kapat','Disable daily memory'],
    'words.masteryToggleOff':['Günlük tekrarı aç','Enable daily memory'],
    'words.masteryStatus':['Öğrenilen {learned}/{total} · Usta {mastered} · Bugün tekrar {due}','Learned {learned}/{total} · Mastered {mastered} · Due today {due}'],
    'words.nextReviewEmpty':['✧ İlk gerçek sözcüğünü öğrenmeden önce günlük tekrarı aç; takvimin burada belirecek.','✧ Enable daily memory before spelling your first real word; its schedule will appear here.'],
    'words.nextReviewOff':['✧ Günlük tekrar kapalı; ders kayıtların ve öğrendiklerin korunur.','✧ Daily review is off; your lessons and learned words are preserved.'],
    'words.nextReviewNow':['✧ Bugünkü gerçek tekrar: {word}','✧ Your due word today: {word}'],
    'words.nextReviewHours':['✧ {word} için tekrar {n} saat sonra','✧ Review {word} in {n} hours'],
    'words.nextReviewDays':['✧ {word} için tekrar {n} gün sonra','✧ Review {word} in {n} days'],
    'words.masteryDisabled':['İsteğe bağlı günlük tekrar kapalı · Ders kayıtların korunur.','Optional daily memory is off · Your existing lesson saves stay intact.'],
    'words.masteryStage':['Kademe {n}','Stage {n}'],
    'words.masteryEntry':['{word} · Ustalık {level}/5','{word} · Mastery {level}/5'],
    'words.masteryLocked':['Kilidi açılmamış sözcük','Locked word'],
    'words.reviewStart':['✦ Bugünkü tekrar: {word}','✦ Today’s review: {word}'],
    'words.reviewResume':['✧ Yarım kalan tekrarı sürdür: {word}','✧ Resume unfinished review: {word}'],
    'words.reviewReturn':['← Derse dön','← Return to lesson'],
    'words.dailyQuests':['☀ Günlük Öğrenme Yolu','☀ Daily Learning Path'],
    'words.badgeCabinet':['✧ Ay Taşı Rozetleri','✧ Moonstone Badges'],
    'words.questLearn':['Yeni sözcük kur','Spell new words'],
    'words.questReview':['Vadesi gelen sözcüğü tekrar kur','Rebuild a due word'],
    'words.badgeFirst':['İlk Işık','First Spark'],
    'words.badgeThree':['Üçlü Çiçek','Triple Bloom'],
    'words.badgeFirstReview':['Hafıza Feneri','Memory Lantern'],
    'words.badgeMasterStage':['Ustalık Tacı','Mastery Crown'],
    'words.gardenNoRewards':['Günlük görevler ve rozetler yalnız öğrenme takibidir; oyun altını vermez.','Quests and badges track learning only; they grant no campaign coins.'],
    'words.guideTitle':['✦ Nasıl oynanır? Çevrimdışı kelime rehberi','✦ How to play? Offline word guide'],
    'words.guideBody':['Harfleri ◀ ▶ ile kaydır; ▼ ile indir, ⇣ ile bırak. Yanyana veya alt alta ipucundaki sözcüğü tamamla. Sonuçsuz harflerden sonra ↔ satır veya ↕ sütun bombası gelir; yönünü değiştirebilirsin. İsteğe bağlı günlük tekrar, doğru sözcüğü kurduktan 1/3/7/14/30 gün sonra açılır.','Move letters with ◀ ▶, step down with ▼, drop with ⇣. Spell the clue word horizontally or vertically. Unmatched letters bring a ↔ row or ↕ column bomb; you can switch its direction. Optional daily review becomes due 1/3/7/14/30 days after correctly spelling the word.'],
    'words.backupTitle':['✧ Öğrenme arşivi','✧ Learning archive'],
    'words.recapTitle':['✧ Sözcük Karnesi','✧ Word Journal'],
    'words.backupNote':['Dersler, ustalık ve yarım kalan tekrar ayrı dosyaya kaydedilir; kampanya etkilenmez. Dosya yalnız sen seçersen paylaşılır.','Lessons, mastery and unfinished reviews are saved to a separate file; the campaign stays untouched. Only you choose whether to share the file.'],
    'words.backupExport':['↥ Kelimeleri yedekle','↥ Save word backup'],
    'words.backupImport':['↧ Kelimeleri geri yükle','↧ Restore word backup'],
    'words.backupConfirmTitle':['Öğrenme arşivini geri yükle?','Restore learning archive?'],
    'words.backupConfirmBody':['Bu işlem mevcut kelime derslerinin, ustalık kayıtlarının ve yarım tekrarın üzerine yazar. Kampanya yıldızları ve altınları değişmez.','This replaces your current word lessons, mastery and unfinished review. Campaign stars and coins stay unchanged.'],
    'words.backupConfirm':['Evet, kelime kayıtlarını değiştir','Yes, replace word records'],
    'words.backupCancel':['Vazgeç','Cancel'],
    'words.backupLoadedTitle':['Öğrenme arşivi geri yüklendi','Learning archive restored'],
    'words.backupLoadedBody':['İki dilin kelimeleri, ustalık takvimi ve varsa yarım tekrar geri geldi.','Both language lessons, mastery schedules and any unfinished review are restored.'],
    'words.backupErrorTitle':['Kelime yedeği açılamadı','Word backup could not be opened'],
    'words.backupErrorBody':['Dosya geçersiz, çok büyük veya cihaz kaydı kullanılamıyor. Mevcut öğrenme ve kampanya kayıtların korundu.','The file is invalid, too large, or device storage is unavailable. Your existing learning and campaign records were preserved.'],
    'words.storageBlockedTitle':['Öğrenme kaydı beklemede','Learning storage unavailable'],
    'words.storageBlockedBody':['Önce mevcut kayıtlar okunmalı ve varsa yarım kalan geri yükleme tamamlanmalı. Kelime Yağmuru geçici olarak durduruldu; tekrar açmayı deneyin.','Existing learning records must be read and any unfinished restore recovered first. Word Rain is temporarily paused; try opening it again.'],
    'words.backupSaveError':['Kelime yedeği oluşturulamadı','Word backup could not be created'],
    'words.pronounce':['◌ Telaffuz / okunuş','◌ Pronunciation / reading'],
    'words.pronHint':['Yazılı okunuş: {guide} · Ses yalnız cihazda yerel ses yüklüyse çalınır.','Written reading: {guide} · Audio plays only with an installed local device voice.'],
    'words.pronLocal':['Yerel ses çalınıyor · Yazılı okunuş: {guide}','Playing local device voice · Written reading: {guide}'],
    'words.pronQueued':['Cihaz yerel ses isteğini kabul etti; sesin başlaması bekleniyor · Yazılı okunuş: {guide}','Local voice request accepted; waiting for playback · Written reading: {guide}'],
    'words.pronPlayed':['Cihaz yerel ses okumayı tamamladı · Yazılı okunuş: {guide}','Local device speech finished · Written reading: {guide}'],
    'words.pronFailed':['Yerel ses çalınamadı. Telefonunun metin okuma ayarlarını kontrol et · Yazılı okunuş: {guide}','Local speech could not play. Check device text-to-speech settings · Written reading: {guide}'],
    'words.pronPending':['Yerel ses henüz başlamadı. Biraz bekleyip yeniden dokun · Yazılı okunuş: {guide}','Local voice has not started. Wait a moment and try again · Written reading: {guide}'],
    'words.pronLoading':['Cihazın ses motoru hazırlanıyor. Birazdan yeniden dokun · Yazılı okunuş: {guide}','Device speech is starting. Tap again shortly · Written reading: {guide}'],
    'words.pronUnavailable':['Bu dilde çevrimdışı ses kurulu değil. Telefonun metin okuma ayarlarından yerel sesi etkinleştirebilirsin · Yazılı okunuş: {guide}','No offline voice is installed for this language. Enable a local voice in the device text-to-speech settings · Written reading: {guide}'],
    'words.learningExtras':['✦ Öğrenme Bahçesi · Günlük görevler · Rozetler · Yedekler','✦ Learning Garden · Daily quests · Badges · Backups'],
    'words.boardStatus':['{language} · {stage} {n}','{language} · {stage} {n}'],
    'map.eyebrow':['MACERA HARİTASI','ADVENTURE MAP'],
    'map.title':['Yıldız Yolu','Starlit Path'],
    'map.description':['Her bölümde krallığa biraz daha ışık getir.','Bring more light to the kingdom with every level.'],
    'map.region':['BÖLGE {n}','REGION {n}'],
    'map.progress':['{done}/20 bölge · {total}/100 toplam','{done}/20 region · {total}/100 overall'],
    'common.back':['← Ana menüye dön','← Back to menu'],
    'play.goal':['GÖREVİN','YOUR GOAL'],
    'play.hold':['TUT','HOLD'],
    'play.score':['PUAN','SCORE'],
    'play.next':['SONRAKİ','NEXT'],
    'play.lines':['SATIR','LINES'],
    'play.level':['SEVİYE','LEVEL'],
    'play.drop':['BIRAK','DROP'],
    'play.tip':['Ay Kayışı: uzun yukarı kaydır = TUT · Duraklatmak için Ⅱ','Moon-Slide: long upward swipe = HOLD · Tap Ⅱ to pause'],
    'assist.combo':['Ay Rehberi: ardışık iki turda satır temizle. HOLD ve sonraki taşı planla.','Moon Guide: clear lines on consecutive turns. Plan with HOLD and the next piece.'],
    'assist.comboFocus':['Ay Rehberi: 2 combo için üç tur peş peşe satır temizle; araya boş tur girerse seri sıfırlanır. HOLD ile parçayı sakla.','Moon Guide: a 2-combo needs line clears on three consecutive turns; an empty turn resets the chain. Save a piece with HOLD.'],
    'assist.longLines':['Ay Rehberi: 12 satır hedefinde uzun süre dengeli kal; yüksek kuleyi düşürmek için boşlukları erken temizle.','Moon Guide: for 12 lines, keep the stack low and clear holes early to avoid topping out.'],
    'assist.comboStatus':['En iyi combo {best}/{target} · Seri {streak} satır','Best combo {best}/{target} · Clear streak {streak} rows'],
    'assist.linesStatus':['Satır {lines}/{target} · Kalan {remaining} · Kule {height}/20','Lines {lines}/{target} · Remaining {remaining} · Stack {height}/20'],
    'assist.stackCaution':[' · Dikkat',' · Caution'],
    'assist.trial':['Ay Rehberi: iki mührü birlikte uyandır. Taşı merkezdeki açıklığa indir.','Moon Guide: awaken both temple seals. Aim for the center opening.'],
    'assist.prism':['Ay Rehberi: önce orta boşluğu bir taşla köprüle, sonra prizmanın yanına yerleşerek ışık yolunu aç.','Moon Guide: bridge the center gap, then place beside the prism to complete its light path.'],
    'assist.lantern':['Ay Rehberi: orta boşluğu köprüle, sol prizmayı uyandır; Ay Feneri ışığı köşeden yukarı çevirecek.','Moon Guide: bridge the center gap and wake the left prism; the Moon Lantern turns its beam upward around the corner.'],
    'assist.lanternBloom':['Ay Rehberi: prizma köprüsünü kur, fener ışığı yukarı çevirsin; ardışık filiz zinciri iki çiçeği uyandırsın.','Moon Guide: bridge the prism, let the lantern turn the beam upward, then awaken the two-sprout chain.'],
    'assist.mirrorEcho':['Ay Rehberi: orta açıklığı köprüle; prizmanın ışığı iki eğik aynadan peş peşe yansıyıp sağdaki filizleri ve kilidi uyandırsın.','Moon Guide: bridge the middle gap; let the prism beam reflect through two diagonal mirrors to awaken the sprouts and lock on the right.'],
    'assist.moonWell':['Ay Rehberi: kuyuda yatay ışık hazır. Sol prizmayı uyandır ve orta köprüyü kur; ayna dikey ışığı kuyuda buluştursun.','Moon Guide: horizontal light already reaches the well. Awaken the left prism and bridge the gap; the mirror will deliver the vertical beam.'],
    'assist.wellSpring':['Ay Rehberi: karanlık kuyu ışığı geçirmez. Sol prizmayı açıp orta boşluğu köprüle; iki yönden buluşan ışık kuyuyu açarak yukarıdaki iki filizi ve kilidi uyandırır.','Moon Guide: a dark well blocks light. Awaken the left prism and bridge the gap; crossing beams open the well, waking both sprouts and the lock above.'],
    'assist.twinWell':['Ay Rehberi: sol prizmayı ve orta köprüyü etkinleştir; alt kuyu iki ışınla açılsın. Alt kuyudan yükselen ışık üst kuyunun yatay ışınına kavuşsun; üst kuyu açılınca son filiz ve kilit uyanır.','Moon Guide: light the left prism and bridge the middle gap to open the lower well. Its upward beam meets the upper well’s horizontal ray; open the upper well to awaken the final sprout and lock.'],
    'assist.frostRelay':['Ay Rehberi: üst prizma feneri uyandırır; fenerin sağ kolunu buz keser, sol kolu üst kuyuya ulaşır. Sol prizmayı açıp orta köprüyü tamamla; alt kuyu açılınca üst kuyu da ikinci ışınla dolar.','Moon Guide: the upper prism feeds the lantern; ice blocks its right branch while its left reaches the upper well. Light the left prism and bridge the gap; the lower well opens, then the upper well receives its second beam.'],
    'play.ice':['Buz','Ice'],
    'play.locked':['Kilitli','Locked'],
    'play.crystal':['Kristal','Crystal'],
    'play.bloom':['Işık Filizi','Light Sprout'],
    'play.pause':['Duraklat','Pause'],
    'play.board':['Tetris alanı','Puzzle board'],
    'play.controlHold':['Tut','Hold piece'],
    'play.controlLeft':['Sol','Move left'],
    'play.controlRight':['Sağ','Move right'],
    'play.controlRotate':['Değiştir','Rotate'],
    'play.labelLeft':['SOL','LEFT'],
    'play.labelRight':['SAĞ','RIGHT'],
    'play.labelRotate':['DEĞİŞTİR','ROTATE'],
    'play.labelDown':['AŞAĞI','DOWN'],
    'play.controlDown':['Aşağı','Soft drop'],
    'play.controlDrop':['Bırak','Hard drop'],
    'kingdom.eyebrow':['SENİN DÜNYAN','YOUR WORLD'],
    'kingdom.title':['Krallığım','My Kingdom'],
    'kingdom.description':['Topladığın yıldızlarla büyüyen bir masal.','A fairy tale growing with the stars you collect.'],
    'kingdom.stars':['Yıldız','Stars'],
    'kingdom.coins':['Altın','Gold'],
    'kingdom.upgrades':['Geliştirme','Upgrades'],
    'kingdom.projects':['Yenileme projeleri','Restoration projects'],
    'kingdom.dream':['Hayalini inşa et','Build your dream'],
    'kingdom.status0':['Yeniden doğmayı bekliyor','Waiting to awaken'],
    'kingdom.status1':['Işık yolu açıldı','The path of light opens'],
    'kingdom.status2':['Bahçeler canlandı','The gardens bloom'],
    'kingdom.status3':['Ay çeşmesi akıyor','The moon fountain flows'],
    'kingdom.status4':['Kraliyet flamaları yükseldi','Royal banners rise'],
    'kingdom.status5':['Taç ışığı tamamlandı','The crown shines again'],
    'kingdom.inspect':['{name} görünümünü incele','Preview {name}'],
    'kingdom.unlock':['Bölüm {n} ile açılır','Unlocks at level {n}'],
    'kingdom.progress':['Geliştirme {stage}/5 · {done}/20 bölüm','Upgrade {stage}/5 · {done}/20 levels'],
    'kingdom.done':['Tamam','Done'],
    'quests.eyebrow':['HER GÜN YENİ BİR IŞIK','NEW LIGHT EVERY DAY'],
    'quests.title':['Görevler','Quests'],
    'quests.description':['Küçük başarılar, büyük maceralar.','Small victories, grand adventures.'],
    'quests.event':['GÜNLÜK MACERA','DAILY ADVENTURE'],
    'quests.gift':['Bugünün hediyesi','Today’s gift'],
    'quests.giftHint':['Görevlerini tamamla, krallığına yeni hazineler taşı.','Complete quests and bring treasures home.'],
    'quests.offline':['● Çevrimdışı etkinlik','● Offline event'],
    'quests.goals':['Günlük hedefler','Daily goals'],
    'quests.reset':['Her gün yenilenir','Refreshes daily'],
    'quests.achievements':['Başarıların','Achievements'],
    'quests.collection':['Özel koleksiyon','Special collection'],
    'quests.first':['İlk Adım','First Step'],
    'quests.master':['Kristal Ustası','Crystal Master'],
    'quests.hero':['Krallık Kahramanı','Kingdom Hero'],
    'quests.play':['2 bölüm tamamla','Complete 2 levels'],
    'quests.lines':['10 satır temizle','Clear 10 lines'],
    'quests.score':['3000 puan kazan','Earn 3000 points'],
    'quests.gold':['{n} altın','{n} gold'],
    'quests.claim':['Al','Claim'],
    'quests.claimed':['Alındı','Claimed'],
    'trial.name':['AY TAPINAĞI','MOON TEMPLE'],
    'trial.today':['Günün Ay Bulmacası','Today’s Moon Puzzle'],
    'trial.hint':['Buz, kilit, filiz ve prizma yollarını birleştir.','Link ice, locks, sprouts and prism paths.'],
    'trial.play':['BULMACAYI OYNA','PLAY PUZZLE'],
    'trial.noRewards':['Çevrimdışı · İlerlemeni değiştirmez','Offline · Campaign progress stays safe'],
    'trial.frost':['Buz Kapısının Anahtarı','Key to the Frost Gate'],
    'trial.aurora':['Kutup Işığı Bahçesi','Aurora Garden'],
    'trial.prism':['Prizma Çiçeği','Prism Blossom'],
    'trial.moonBridge':['Ay Prizması Köprüsü','Moon Prism Bridge'],
    'trial.lanternTurn':['Ay Feneri Kavşağı','Moon Lantern Junction'],
    'trial.lanternBloom':['Ay Feneri Bahçesi','Moon Lantern Garden'],
    'trial.mirrorEcho':['Ay Aynası Yankısı','Moon Mirror Echo'],
    'trial.moonWell':['Ay Işık Kuyusu','Moonlight Well'],
    'trial.wellSpring':['Ay Kaynağı Zinciri','Moon Spring Chain'],
    'trial.twinWell':['Ay İkiz Kuyuları','Twin Moon Wells'],
    'trial.frostRelay':['Ay Donuk Fener Rölesi','Frost Lantern Relay'],
    'trial.archive':['Ay Tapınağı Arşivi','Moon Temple Archive'],
    'trial.archiveHint':['Eski ışık yollarını ödülsüz yeniden oyna.','Replay earlier light paths without campaign rewards.'],
    'trial.wellGateCanvas':['Ay Tapınağı tahtası: karanlık kuyu ışını durdurur, iki yönden gelen ışın onu açar.','Moon Temple board: a dark well blocks the beam until two crossing beams open it.'],
    'trial.twinWellCanvas':['Ay Tapınağı tahtası: iki kuyu sırayla açılır; alt kuyudaki ışık üst kuyunun ikinci ışınını sağlar.','Moon Temple board: two wells open in sequence; the lower well delivers the second beam to the upper well.'],
    'trial.frostRelayCanvas':['Ay Tapınağı tahtası: buz fener ışığının sağ kolunu keser; sol kol üst kuyuya, alt kuyudan gelen dikey ışın ikinci kapıya ulaşır.','Moon Temple board: ice blocks the lantern’s right branch; the left branch reaches the upper well, while the lower well delivers its second beam.'],
    'trial.prismSeal':['Prizma','Prism'],
    'trial.lanternSeal':['Fener','Lantern'],
    'trial.mirrorSeal':['Ayna','Mirror'],
    'trial.wellSeal':['Kuyu','Well'],
    'trial.canvas':['Ay Tapınağı bulmaca alanı','Moon Temple puzzle board'],
    'trial.ice':['Buz','Ice'],
    'trial.lock':['Kilit','Lock'],
    'trial.bloom':['Filiz','Sprout'],
    'trial.crystal':['Kristal','Crystal'],
    'trial.complete':['Ay Tapınağı ışıldıyor! ✦','The Moon Temple shines! ✦'],
    'trial.completeHint':['Tüm mühürleri uyandırdın. Krallık kaydın aynen korundu.','All seals awakened. Your campaign save is untouched.'],
    'trial.tryAgain':['Tapınak yeniden denemeni bekliyor','The temple awaits another try'],
    'trial.tryAgainHint':['Mühürler birlikte açılmalı.','Both seals must be unlocked.'],
    'trial.retry':['Yeniden dene','Try again'],
    'trial.return':['Görevlere dön','Back to quests'],
    'settings.eyebrow':['OYUN SENİN, KURALLAR SENİN','YOUR GAME, YOUR RULES'],
    'settings.title':['Ayarlar','Settings'],
    'settings.description':['Rahat bir macera için ince ayarlar.','Fine-tune your relaxing adventure.'],
    'settings.sound':['Ses efektleri','Sound effects'],
    'settings.soundVolume':['Efekt ses seviyesi','Effect volume'],
    'settings.musicVolume':['Müzik ses seviyesi','Music volume'],
    'settings.soundHint':['Bloklar ve ödüller','Blocks and rewards'],
    'settings.music':['Arka plan müziği','Background music'],
    'settings.musicHint':['Özgün hafif kristal melodileri','Original gentle crystal melodies'],
    'settings.motion':['Animasyonlar','Animations'],
    'settings.motionHint':['Hareket ve parıltı','Motion and glow'],
    'settings.vibration':['Titreşim','Haptics'],
    'settings.vibrationHint':['Dokunsal geri bildirim','Touch feedback'],
    'settings.dark':['Koyu görünüm','Dark theme'],
    'settings.darkHint':['Gece mavisi arayüz','Night-blue interface'],
    'settings.language':['Dil','Language'],
    'settings.languageHint':['Oyun arayüzü','Game interface'],
    'settings.backup':['Yedek oluştur','Create backup'],
    'settings.backupHint':['İlerlemeyi dosyaya kaydet','Save progress to a file'],
    'settings.export':['Dışa aktar','Export'],
    'settings.restore':['Yedeği geri yükle','Restore backup'],
    'settings.restoreHint':['Kaydedilmiş ilerlemeyi aç','Open saved progress'],
    'settings.import':['Dosya seç','Choose file'],
    'settings.note':['İlerlemen bu cihazda saklanır. Hesap veya internet gerekmez.','Your progress stays on this device. No account or internet required.'],
    'modal.tutorialTitle':['Yeni bir krallık sırrı ✦','A new kingdom secret ✦'],
    'modal.ready':['Hazırım','I’m ready'],
    'modal.win':['Bölüm tamamlandı! ✦','Level complete! ✦'],
    'modal.bloomWin':['Işık Zinciri tamamlandı! ✿','Light Chain complete! ✿'],
    'modal.goalFail':['Hedef doğrulanamadı','Goal not verified'],
    'modal.goalError':['Bölüm hedefi kaydedilemedi.','Level goal could not be saved.'],
    'modal.winDetails':['{prefix}{stars} · {score} puan · {coins} altın','{prefix}{stars} · {score} points · {coins} gold'],
    'modal.bloomDetails':['{n} filiz ışıldadı · ','{n} sprouts illuminated · '],
    'modal.next':['Sonraki bölüm','Next level'],
    'modal.map':['Bölüm haritası','Level map'],
    'modal.retry':['Yeniden dene','Try again'],
    'modal.retryHint':['Her denemede biraz daha ustalaşıyorsun.','Every attempt makes you stronger.'],
    'modal.replay':['Tekrar oyna','Play again'],
    'modal.pause':['Mola zamanı','Take a breather'],
    'modal.pauseHint':['Hazırsan devam et.','Continue when you’re ready.'],
    'modal.resume':['Devam et','Continue'],
    'modal.backupReadingTitle':['Yedek okunuyor','Reading backup'],
    'modal.backupReadingBody':['Dosya doğrulanıyor. İptal ederseniz kayıtlarınız değişmez.','Checking the file. Cancelling leaves your records unchanged.'],
    'modal.restoreConfirmTitle':['Kampanya yedeğini yükle?','Restore campaign backup?'],
    'modal.restoreConfirmBody':['Bu işlem mevcut kampanya ilerlemesini değiştirir ve önceki aktif Tetris oyununu sona erdirir. Kelime Yağmuru kayıtları korunur. Onaylamadan hiçbir yedek uygulanmaz.','This replaces current campaign progress and ends the previous active Tetris game. Word Rain records are kept. No backup is applied until you confirm.'],
    'modal.restoreConfirm':['Yedeği yükle','Restore backup'],
    'modal.restoreCancel':['İptal','Cancel'],
    'modal.restoreWriteError':['Yedek kaydedilemedi. Önceki kampanya ve bekleyen oyun kaydı korundu.','Backup could not be saved. Previous campaign and pending game save were kept.'],
    'modal.saveLoaded':['Yedek yüklendi','Backup restored'],
    'modal.saveLoadedHint':['İlerlemen geri getirildi. Önceki aktif Tetris oyunu yedeğe dahil değildir.','Your progress has been restored. The previous active Tetris game is not included in the backup.'],
    'modal.saveError':['Yedek açılamadı','Cannot open backup'],
    'modal.close':['Kapat','Close'],
    'modal.large':['Dosya çok büyük','File too large'],
    'modal.largeHint':['En fazla 1 MB yedek yükleyebilirsin.','Maximum backup size is 1 MB.'],
    'modal.saveWarning':['Kayıt uyarısı','Save warning'],
    'modal.saveWarningHint':['Önceki kayıt okunamadı; veri silinmedi. ','Previous save could not be read; data was not deleted. '],
    'modal.claimWriteError':['Günlük ödül kaydedilemedi. Altın ve görev durumu değişmedi; tekrar deneyin.','Daily reward could not be saved. Gold and quest status are unchanged; try again.'],
    'modal.buildWriteError':['Restorasyon kaydedilemedi. Altın ve restorasyon seviyesi değişmedi; tekrar deneyin.','Restoration could not be saved. Gold and restoration level are unchanged; try again.'],
    'modal.settingWriteError':['Ayar kaydedilemedi. Önceki ayar korundu; tekrar deneyin.','Setting could not be saved. The previous setting was kept; try again.'],
    'modal.activePending':['Oyun kaydı beklemede; uygulamayı kapatmadan tekrar deneyin.','Game save pending; try again before closing the app.'],
    'modal.discardActive':['Bozuk oyunu sil','Discard damaged game'],
    'modal.discardActiveHint':['Onaylarsanız yalnızca bu aktif oyun kaydı silinir; bölüm ilerlemesi ve ödüller korunur.','Confirm to discard only this active game save; campaign progress and rewards are kept.'],
    'modal.activeCorrupt':['Aktif oyun kaydı bozuk veya uyumsuz; üzerine yazılmadı.','Active game save is damaged or incompatible; it was not overwritten.'],
    'modal.rewardPending':['Bölüm ödülü henüz kaydedilemedi. Aynı oyunu tekrar kaydetmeyi deneyin.','Level reward is not saved yet. Try saving the same game again.'],
    'modal.saveInvalid':['Geçersiz veya hasarlı yedek dosyası.','Invalid or damaged backup file.'],
    'modal.corruptLevel':['Bozuk bölüm kaydı.','Corrupted level record.'],
    'modal.incompatible':['Geçersiz veya uyumsuz kayıt.','Invalid or incompatible save.'],
  };
  const dictionaries={tr:{},en:{}};
  for(const [key,[tr,en]] of Object.entries(pairs)){dictionaries.tr[key]=tr;dictionaries.en[key]=en;}
  const names={
    'royal-garden':['Kraliyet Bahçesi','Royal Garden'],
    'crystal-forest':['Kristal Ormanı','Crystal Forest'],
    'cloud-castle':['Bulut Şatosu','Cloud Castle'],
    'star-harbor':['Yıldız Limanı','Star Harbor'],
    'moon-kingdom':['Ayışığı Krallığı','Moonlit Kingdom']
  };
  const finales=['The Flowers’ Vow','Crystal Beneath the Roots','Cloud Throne','Course of the Stars','Moonlight Crown'];
  const goals={
    lines:'Clear {n} lines',score:'Earn {n} points',combo:'Make {n} combos',crystals:'Collect {n} crystals',
    ice:'Break {n} ice cells',locked:'Unlock {n} cells',bloom:'Grow {n} light sprouts'
  };
  const tutorials={
    1:'Complete a horizontal line.',2:'Rotate a falling piece.',3:'Try a hard drop.',4:'Clear several lines.',
    5:'Use the next-piece preview and HOLD.',9:'Clear lines on consecutive turns to build a combo.',
    15:'Clear the line holding a crystal to collect it.',25:'Place a block beside a locked cell to open it.',
    35:'Clear the icy row twice: the first hit cracks the ice.',55:'Wake a sleeping Light Sprout by placing a block beside it.',
    76:'Light Chain: awaken one sprout to spread light through adjacent sprouts.'
  };
  function lang(value){return value==='en'?'en':'tr';}
  function substitute(value,vars){return String(value).replace(/\{(\w+)\}/g,(_,key)=>Object.hasOwn(vars,key)?String(vars[key]):'{'+key+'}');}
  function t(key,language='tr',vars={}){return substitute(dictionaries[lang(language)][key]||dictionaries.tr[key]||key,vars);}
  function goal(level,language='tr'){
    if(lang(language)==='tr')return level.objective.label;
    return substitute(goals[level.objective.type]||'',{n:level.objective.target});
  }
  function regionName(id,language='tr'){const pair=names[id];return pair?pair[lang(language)==='en'?1:0]:id;}
  function levelName(level,language='tr'){
    if(lang(language)==='tr')return level.name;
    if(level.id===76)return 'Light Chain';
    if(level.id%20===0)return finales[level.id/20-1];
    return `Level ${level.id}`;
  }
  function tutorial(level,language='tr'){return lang(language)==='en'?tutorials[level.id]||level.tutorial:level.tutorial;}
  function coach(level,language='tr',inTrial=false){
    if(inTrial==='frost-relay')return t('assist.frostRelay',language);
    if(inTrial==='twin-well')return t('assist.twinWell',language);
    if(inTrial==='well-spring')return t('assist.wellSpring',language);
    if(inTrial==='moon-well')return t('assist.moonWell',language);
    if(inTrial==='mirror-echo')return t('assist.mirrorEcho',language);
    if(inTrial==='lantern-bloom')return t('assist.lanternBloom',language);
    if(inTrial==='lantern-turn')return t('assist.lantern',language);
    if(inTrial==='moon-bridge')return t('assist.prism',language);
    if(inTrial)return t('assist.trial',language);
    if([44,58,79,86].includes(level?.id)&&level.objective?.type==='combo'&&level.objective.target>1)return t('assist.comboFocus',language);
    if(level?.id===91&&level.objective?.type==='lines')return t('assist.longLines',language);
    if(level?.id>=40&&level.objective?.type==='combo'&&level.objective.target>1)return t('assist.combo',language);
    return t('play.tip',language);
  }
  function comboStatus(state,target,language='tr'){
    const best=Math.min(target,Math.max(0,state.maxCombo||0));
    const streak=Math.max(0,(state.combo??-1)+1);
    return t('assist.comboStatus',language,{best,target,streak});
  }
  function linesStatus(state,target,language='tr'){
    const lines=Math.min(target,Math.max(0,state.lines||0));
    const first=(state.board||[]).findIndex(row=>row.some(cell=>cell!==null));
    const height=first<0?0:state.board.length-first;
    return t('assist.linesStatus',language,{lines,target,remaining:target-lines,height})+
      (height>=14?t('assist.stackCaution',language):'');
  }
  function trialProgress(entries,language='tr'){
    const keys={targetIce:'trial.ice',targetUnlocks:'trial.lock',targetCrystals:'trial.crystal',targetBlooms:'trial.bloom',targetPrisms:'trial.prismSeal',targetLanterns:'trial.lanternSeal',targetMirrors:'trial.mirrorSeal',targetWells:'trial.wellSeal'};
    return entries.map(p=>`${t(keys[p.key]||p.key,language)} ${p.current}/${p.target}`).join(' · ');
  }
  function backupError(message,language='tr'){
    if(lang(language)==='tr')return String(message);
    const matching={'Geçersiz yedek dosyası.':'modal.saveInvalid','Bozuk bölüm kaydı.':'modal.corruptLevel',
      'Geçersiz veya uyumsuz kayıt.':'modal.incompatible'};
    return t(matching[message]||'modal.saveInvalid','en');
  }
  const lookup={};
  for(const [key,value] of Object.entries(pairs))for(const text of value){
    // Identical bilingual labels are harmless. Longer labels remain exact matches.
    if(!lookup[text])lookup[text]=key;
  }
  lookup['Kaydırarak da oynayabilirsin · Duraklatmak için Ⅱ']='play.tip';
  function apply(doc,language){
    if(!doc||!doc.createTreeWalker||!doc.body)return;
    const walker=doc.createTreeWalker(doc.body,4); // NodeFilter.SHOW_TEXT
    let node;
    while((node=walker.nextNode())){
      const value=node.nodeValue,trimmed=value?.trim(),key=lookup[trimmed];
      if(key)node.nodeValue=value.replace(trimmed,t(key,language));
    }
    if(doc.querySelectorAll)doc.querySelectorAll('[aria-label]').forEach(el=>{
      const key=lookup[el.getAttribute('aria-label')];
      if(key)el.setAttribute('aria-label',t(key,language));
    });
    if(doc.documentElement)doc.documentElement.lang=lang(language);
  }
  return {dictionaries,t,goal,regionName,levelName,tutorial,coach,comboStatus,linesStatus,trialProgress,backupError,lang,apply};
});
