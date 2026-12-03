/* KD-05H frozen data. Historical facts in original question wording; lexical sources in licenses/kd05h-NOTICE.txt. */
(function(root){
'use strict';
// ID|source key|TR answer|EN answer|TR clue|EN clue. Proper names are not added to the general lexical pool.
const history=`h01|os1-3|Gize|Giza|MÖ üçüncü binyılda Mısır'daki büyük piramitlerin bulunduğu plato?|Egyptian plateau where the great pyramids were built in the third millennium BCE?
h02|os1-3|Sümer|Sumer|Ur kentinin ait olduğu Güney Mezopotamya uygarlığı?|Southern Mesopotamian civilization of the city of Ur?
h03|os1-3|İndus|Indus|MÖ üçüncü binyılda bugünkü Pakistan'da gelişen nehir vadisi uygarlığının adı?|River valley associated with the ancient civilization of Harappa?
h04|os1-4|Hitit|Hittite|MÖ ikinci binyılda Orta Anadolu'da güç kazanan devlet?|Ancient Anatolian power that concluded a treaty with Egypt in the thirteenth century BCE?
h05|os1-4|Kadeş|Kadesh|MÖ on üçüncü yüzyılda Mısır ile Anadolu devleti arasındaki barışla anılan kent?|City associated with the famous peace treaty between Egypt and its Anatolian rival?
h06|os1-4|Babil|Babylon|MÖ altıncı yüzyılda Yahudalıların sürgünüyle anılan Mezopotamya kenti?|Mesopotamian city associated with the Judean exile beginning in 597 BCE?
h07|os1-4|Kiros|Cyrus|MÖ 559 dolaylarında Pers hükümdarı olan Büyük unvanlı kişi?|Persian ruler known as the Great who began his reign around 559 BCE?
h08|os1-6|Girit|Crete|MÖ ikinci binyılda Minos uygarlığının geliştiği Akdeniz adası?|Mediterranean island that was the center of Minoan civilization?
h09|os1-6|Roma|Rome|Geleneksel kuruluş tarihi MÖ 753 olan İtalya kenti?|Italian city traditionally founded in 753 BCE?
h10|os1-6|Sezar|Caesar|MÖ 44 yılında öldürülen Romalı Julius'un soyadı?|Surname of Julius, the Roman leader who died in 44 BCE?
h11|os1-6|İssos|Issus|MÖ 333'te İskender ile Pers kuvvetlerinin karşılaştığı yer?|Site of Alexander's victory over Persia in 333 BCE?
h12|os1-6|Pompei|Pompeii|İskender'in zaferini betimleyen ünlü mozaiğin bulunduğu antik İtalya kenti?|Ancient Italian town where the famous Alexander battle mosaic was uncovered?
h13|os1-10|Şapur|Shapur|260 yılında Roma hükümdarı Valerianus'u esir alan Sasani kralının adı?|Name of the Sasanian monarch who captured Valerian in 260 CE?
h14|os1-10|Zenobya|Zenobia|267 yılında Palmira'nın başına geçen kadın hükümdar?|Woman who took power in Palmyra in 267 CE?
h15|os1-10|Milano|Milan|313 tarihli dinî hoşgörü fermanına adını veren İtalya kenti?|Italian city associated with the religious toleration edict of 313 CE?
h16|os1-10|Aksum|Aksum|Doğu Afrika'da Geç Antik Çağda önemli bir ticaret merkezi olan krallık?|Late antique trading kingdom in eastern Africa?
h17|cfr|Polo|Polo|On üçüncü yüzyılda Asya yolculuklarıyla tanınan Venedikli Marco'nun soyadı?|Surname of the Venetian traveler Marco, associated with Silk Road journeys?
h18|cfr|Matbaa|Press|1450'lerde Avrupa'da hareketli metal harflerle kitap basımını hızlandıran düzenek?|Machine associated with Johannes Gutenberg's book production in the 1450s?
h19|cfr|Kolomb|Columbus|1492'de Atlas Okyanusu'nu aşan Kristof adlı denizcinin soyadı?|Surname of Christopher, who crossed the Atlantic in 1492?
h20|cfr|Lisa|Lisa|Leonardo'nun 1503 dolaylarında başladığı ünlü Mona portresindeki kadının adı?|Given name in the title of Leonardo's famous portrait begun around 1503?
h21|cfr|Galileo|Galileo|On yedinci yüzyıl başında teleskop gözlemleriyle tanınan Galilei'nin adı?|Given name of Galilei, the astronomer known for early seventeenth-century telescope observations?
h22|cfr|Viyana|Vienna|1814'te Napolyon dönemi sonrası diplomatik kongreye ev sahipliği yapan kent?|City that hosted the major diplomatic congress beginning in 1814?
h23|cfr|Fransa|France|1789'da monarşiye karşı başlayan büyük devrimin ülkesi?|Country where a major revolution against royal rule began in 1789?
h24|cfr|Haiti|Haiti|1804'te köleliğe karşı devrim sonucunda bağımsız olan Karayip devleti?|Caribbean country that achieved independence in 1804 after a revolution against slavery?
h25|cfr|Aşı|Vaccine|1796'da çiçek hastalığına karşı bağışıklık oluşturmak amacıyla kullanılan tıbbi uygulamanın temel ürünü?|Medical preparation associated with the 1796 advance in smallpox prevention?
h26|cfr|Engels|Engels|1848'de Karl Marx ile ortak manifesto yayımlayan Friedrich'in soyadı?|Surname of Friedrich, who coauthored a manifesto with Karl Marx in 1848?
h27|cfr|Meiji|Meiji|1868'de Japonya'nın modernleşme dönemine adını veren imparatorluk dönemi?|Japanese imperial era associated with the restoration beginning in 1868?
h28|cfr|Almanya|Germany|1871'de Bismarck'ın öncülüğünde birleşen Avrupa ülkesi?|European country unified under Bismarck's leadership in 1871?
h29|cfr|Berlin|Berlin|1884'te Afrika üzerindeki sömürgeci rekabetle ilgili konferansın başladığı kent?|European city where the 1884 conference on colonial competition in Africa began?
h30|nasa|Aldrin|Aldrin|1969'da Neil Armstrong ile Ay yüzeyine inen Buzz lakaplı astronotun soyadı?|Surname of Buzz, who landed on the Moon with Neil Armstrong in 1969?
h31|nasa|Collins|Collins|1969'daki Ay inişinde yörüngedeki komuta aracını yöneten Michael'ın soyadı?|Surname of Michael, who piloted the command module during the 1969 lunar landing?
h32|nara|Magna|Magna|1215 tarihli ünlü İngiliz özgürlük belgesinin Carta'dan önce gelen sözcüğü?|First word of the famous English charter of 1215 ending in Carta?`.split('\n').map(s=>s.split('|'));
const tr=`TUR10-0007070|adalet|Hak ve hukuka uygunluk, hakkı gözetme, doğruluk, türe
TUR10-0090830|belge|Bir gerçeğe tanıklık eden yazı, fotoğraf, resim, film vb.
TUR10-0121820|buhar|Isı etkisiyle sıvıların ve bazı katıların dönüştükleri gaz durumu
TUR10-0126630|buz|Donarak katı duruma gelmiş su
TUR10-0145620|çakıl|Deniz kıyılarında veya derelerde suyun aşındırması ile sivrilikleri kaybolmuş, toparlak veya badem biçiminde ufak bir taş türü
TUR10-0151930|çarpım|Çarpma işleminin sonucu olan sayı
TUR10-0181750|damar|Canlı varlıklarda kanın veya besleyici sıvıların dolaştığı kanal
TUR10-0239680|eksen|Üzerinde bir pozitif yön varsayılan sonsuz doğru
TUR10-0271650|fırtına|Yağmur ve kasırga getiren çok güçlü rüzgâr
TUR10-0279750|frekans|Ses, dalga ve benzerinin birim zamandaki titreşim sayısı
TUR10-0307710|gövde|Hayvanlarda baş, ayak ve kuyruktan, ağaçlarda kök ve dallardan geri kalan bölüm
TUR10-0415100|toprak|Yer kabuğunun, toz durumuna gelmiş türlü kütle kırıntılarıyla, çürümüş organik cisimlerden oluşan ve canlılara yaşama ortamı sağlayan yüzey bölümü
TUR10-0419600|kare|Bir sayının kendisiyle çarpımı
TUR10-0440060|kemik|İnsanın ve omurgalı hayvanların çatısını oluşturan türlü biçimdeki sert organların genel adı
TUR10-0485560|kral|En yüksek devlet otoritesini, bütün devlet başkanlığı yetkilerini kalıtım veya soylularca seçilme yoluyla elinde bulunduran kimse
TUR10-0489870|kum|Silisli kütlelerin, kayaların, doğal etkenlerle parçalanarak ufalanmasından oluşan, deniz kıyısı, dere yatağı vb. yerlerde çok bulunan, ufak, sert tanecikler
TUR10-0516390|maden|Yer kabuğunun bazı bölgelerinde çeşitli iç ve dış doğal etkenlerle oluşan, ekonomik yönden değer taşıyan mineral
TUR10-0516450|metal|Çok yüksek elektrik ve ısı iletkenliği, kendine özgü parlaklığı olan, oksijenli birleşimiyle çoğunlukla bazik oksitler veren madde
TUR10-0528930|matbaa|Resim klişesi, dökme harf, taş kalıp kullanarak makine yardımı ile kâğıt, bez ve benzerine yazı, resim, çıkarma işi yapılan yer
TUR10-0601000|ölçüm|Ölçme işi
TUR10-0638570|pusula|Üzerinde kuzey-güney doğrultusunu gösteren bir mıknatıs iğnesi bulunan ve yön tespit etmek için kullanılan kadranlı araç
TUR10-0688410|cam|Soda veya potas katılmış silisli kumun ateşte eritilmesiyle yapılan sert, saydam ve çabuk kırılır cisim
TUR10-0694870|sinir|Duyu ve hareket uyarılarını beyinden organlara, organlardan beyne ileten beyazımsı teller ve bu tellerin oluşturduğu demet
TUR10-0714020|sel|Sürekli yağmurlardan veya eriyen karlardan oluşan, geçtiği yerlere zarar veren taşkın su
TUR10-0734030|ışın|Bir ışık kaynağından çıkarak her yöne yayılıp giden ışık demeti
TUR10-0824030|yağmur|Atmosferdeki su buharının yoğunlaşmasıyla oluşan ve yeryüzüne düşen yağışın sıvı durumda olanı
TUR10-0866470|kalp|Göğüs boşluğunda, iki akciğer arasında, vücudun her yanından gelen kanı akciğerlere ve oradan gelen temiz kanı da vücuda dağıtan organ`.split('\n').map(s=>['tr',...s.split('|')]);
const en=`02668826-n|abacus|a calculator that performs arithmetic functions by manually sliding counters on rods or in grooves
02712226-n|anchor|a mechanical device that prevents a vessel from moving
02728797-n|anvil|a heavy block of iron or steel on which hot metals are shaped by hammering
02798192-n|barrel|a cylindrical container that holds liquids
02817995-n|beacon|a tower with a light that gives warning of shoals to passing ships
02827590-n|bell|a hollow device made of metal that makes a ringing sound when struck
02901994-n|bridge|a structure that allows people or vehicles to cross an obstacle such as a river or canal or railway etc.
02913195-n|bucket|a roughly cylindrical vessel that is open at the top
02936496-n|cabinet|a piece of furniture resembling a cupboard with doors and shelves and drawers; for storage or display
02951508-n|candle|stick of wax with a wick in the middle
03084501-n|compass|navigational instrument for finding directions
03130380-n|cradle|a baby bed with sides and rockers
03152175-n|cup|a small open container usually used for drinking; usually has a handle
03155743-n|curtain|hanging cloth used as a blind (especially for a window)
03194391-n|diary|a personal journal (as a physical object)
03238608-n|drawer|a boxlike container in a piece of furniture; made so as to slide in and out
03292644-n|engine|motor that converts thermal energy to mechanical work
03364412-n|flask|bottle that has a narrow neck
03445436-n|globe|a sphere on which a map (especially of the earth) is represented
03486255-n|hammer|a hand tool with a heavy rigid head and a handle; used to deliver an impulsive force by striking
03526239-n|hinge|a joint that holds two parts together so that one can swing relative to the other
03537522-n|hook|a curved or bent implement for suspending or pulling something
03618023-n|kettle|a metal pot for stewing or boiling; usually has a lid
03637568-n|ladder|steps consisting of two parallel members connected by rungs; for climbing up or down
03646302-n|lantern|light in a transparent protective case
03661810-n|lens|a transparent optical device used to converge or diverge transmitted light and to form images
03664618-n|lever|a rigid bar pivoted about a fulcrum
03778568-n|mirror|polished surface that forms images by reflecting light
03868196-n|oven|kitchen appliance used for baking or roasting
03879094-n|paddle|a short light oar used without an oarlock to propel a canoe or small boat
03914323-n|pencil|a thin cylindrical pointed writing implement; a rod of marking substance encased in wood
04026692-n|pulley|a simple machine consisting of a wheel with a groove in which a rope can run to change the direction or point of application of a force applied to the rope
04028192-n|pump|a mechanical device that moves fluid or gas by pressure or suction
04125870-n|ruler|measuring stick consisting of a strip of wood or metal or plastic with a straight edge that is used for drawing straight lines and measuring lengths
04223701-n|sieve|a strainer for separating lumps from powdered material or grading particles
04295410-n|spring|a metal elastic device that returns to its shape or position when pushed or pulled or pressed
04430980-n|thimble|a small metal cap to protect the finger while sewing; can be used as a small container
04483494-n|tray|an open receptacle for holding or displaying or serving articles or food
04526448-n|valve|control consisting of a mechanical device for controlling the flow of a fluid
04613932-n|wrench|a hand tool that is used to hold or twist a nut or bolt`.split('\n').map(s=>['en',...s.split('|')]);
const data=Object.freeze({history:Object.freeze(history.map(Object.freeze)),definitions:Object.freeze([...tr,...en].map(Object.freeze))});
if(typeof module==='object'&&module.exports)module.exports=data;if(root)root.CrystalClueDataKD05H=data;})(globalThis);
