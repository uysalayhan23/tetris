/* Frozen CLDR 47 keyword associations and selected periodic-table attribution records. */
(function(root){const visual=`🐕|dog|animal, pet|köpek|hav hav, hayvan, kuçu kuçu
🐈|cat|animal, kitten, pet|kedi|hayvan, pisi pisi, sarman
🦁|lion|alpha, animal, Leo|aslan|burç, hayvan, ormanların kralı
🐅|tiger|animal, big, cat, predator|kaplan|büyük kedi, etobur, kedigiller
🦒|giraffe|animal, spots|zürafa|hayvan, noktalar, uzun
🐇|rabbit|animal, bunny, pet|tavşan|diş, havuç, kemirgen
🦔|hedgehog|animal, spiny|kirpi|diken, dikenli, hayvan
🐧|penguin|antarctica, bird|penguen|buz, hayvan, soğuk
🦉|owl|bird, wise|baykuş|bilge, hayvan
🦜|parrot|bird, pirate|papağan|kırmızı kuş, konuşma, korsan
🐬|dolphin|flipper, ocean|yunus|deniz, hayvan, okyanus
🐜|ant|garden, insect|karınca|bahçe, böcek, çalışkan
🦂|scorpion|Scorpius, zodiac|akrep|burç, iğne, zehir
🌵|cactus|desert, drought, plant|kaktüs|bitki, çöl, diken
🍄|mushroom|fungus, toadstool||
🎾|tennis|ball, racquet, sport||
🎳|bowling|ball, game, strike||
🪈|flute|band, fife, instrument|flüt|ahşap üflemeli, bando, boru
📷|camera|photo, selfie, snap||
🍋|lemon|citrus, fruit, sour|limon|gıda, meyve, narenciye
🍌|banana|fruit, potassium|muz|gıda, maymun, meyve
🍆|eggplant|aubergine, vegetable|patlıcan|gıda, sebze, yemek
🥕|carrot|food, vegetable|havuç|gıda, sebze, tavşan
🥚|egg|breakfast, food|yumurta|kahvaltı, tavuk, yiyecek
🍕|pizza|cheese, pepperoni||
🧹|broom|cleaning, sweeping, witch|süpürge|cadı, ev işi
🧼|soap|bar, bathing, cleaning|sabun|banyo, el yıkamak, kalıp
🧽|sponge|absorbing, porous, soak|sünger|bulaşık, emici
🛏️|bed|hotel, sleep|yatak|otel, uyku
🪑|chair|seat, sit|sandalye|iskemle, oturma
✂️|scissors|cut, paper, tool||
🔑|key|lock, password, unlock|anahtar|kilit, parola, şifre
🧲|magnet|attraction, horseshoe, positive|mıknatıs|at nalı, çekim, elektrik yükü
🚕|taxi|cab, cabbie, car|taksi|araba, taşıt
🚌|bus|school, vehicle|otobüs|minibüs, toplu taşıma
🚐|minibus|drive, van, vehicle|minibüs|otobüs, toplu taşıma
🚲|bicycle|bike, cycling, cyclist|bisiklet|sürüş, taşıt
🚆|train|choo, railway|tren|demiryolu, taşıt
🚇|metro|subway, travel|metro|marmaray, toplu taşıma, tren
✈️|airplane|aeroplane, flying, jet|uçak|jet, seyahat, uçmak
🚀|rocket|launch, space, travel|roket|çıkış, uzay, yolculuk
🚢|ship|boat, passenger, travel|gemi|seyahat, titanik, toplu taşıma
⛴️|ferry|boat, passenger|feribot|arabalı vapur, tekne, vapur
⛵|sailboat|sailing, sea, yacht||
⚓|anchor|ship, tool|çıpa|çapa, denizcilik, gemi
🧭|compass|direction, magnetic, navigation|pusula|hedef bulma, manyetik, navigasyon
🏰|castle|building, European|şato|bina, kale
🏠|house|building, home||
🏥|hospital|building, doctor, medicine|hastane|bina, klinik, sağlık ocağı
🏫|||okul|bina, lise
🏨|||otel|bina, kalacak yer
🏭|||fabrika|bina, sanayi
🏦|||banka|bina, dolar, para
🧱|brick|clay, mortar, wall|tuğla|duvar, harç, inşaat
🪵|wood|log, lumber, timber|kütük|ağaç, ahşap, kereste
🪙|coin|dollar, euro, metal||
💡|||ampul|elektrik, ışık
🔭|||teleskop|alet, uzay gözlemleme
☀️|sun|bright, rays, space|güneş|aydınlık, ışık, sıcak
⭐|star|astronomy, white|yıldız|gece, gökyüzü`.split('\n').map(s=>s.split('|'));
const history=`2|Pierre Janssen
11|Humphry Davy
12|Joseph Black
15|Hennig Brand
21|Lars Fredrik Nilson
22|William Gregor
27|Georg Brandt
32|Clemens Winkler
36|William Ramsay
37|Robert Bunsen
39|Johan Gadolin
41|Charles Hatchett
44|Karl Ernst Claus
49|Ferdinand Reich
53|Bernard Courtois
57|Carl Gustaf Mosander
59|Carl Auer von Welsbach
64|Jean Charles Galissard de Marignac
69|Per Teodor Cleve
71|Georges Urbain
72|Dirk Coster
73|Anders Gustaf Ekeberg
76|Smithson Tennant
78|Antonio de Ulloa
81|William Crookes
85|Dale R. Corson
86|Friedrich Ernst Dorn
87|Marguerite Perey
89|Friedrich Oskar Giesel
93|Edwin McMillan
94|Glenn T. Seaborg`.split('\n').map(s=>s.split('|'));
const data={visual,history};if(typeof module==='object'&&module.exports)module.exports=data;if(root)root.CrystalClueAccessKD05E=data;})(globalThis);
