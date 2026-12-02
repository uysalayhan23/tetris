/* Frozen KD-05F source data; licenses/kd05f-NOTICE.txt. */
(function(root){const definitions=`01442155-n|carp|any of various freshwater fish of the family Cyprinidae
01532313-n|finch|any of numerous small songbirds with short stout bills adapted for crushing seeds
01535980-n|canary|any of several small Old World finches
01559826-n|thrush|songbirds characteristically having brownish upper plumage with a spotted breast
01581901-n|raven|large black bird with a straight bill and long wedge-shaped tail
01584861-n|magpie|long-tailed black-and-white crow that utters a raucous chattering call
01613596-n|falcon|diurnal birds of prey having long pointed powerful wings adapted for swift flight
01615935-n|eagle|any of various large keen-sighted diurnal birds of prey noted for their broad wings and strong soaring flight
01618727-n|osprey|large harmless hawk found worldwide that feeds on fish and builds a bulky nest often occupied for years
01632925-n|newt|small usually bright-colored semiaquatic salamanders of North America and Europe and northern Asia
01642406-n|frog|any of various tailless stout-bodied amphibians with long hind limbs for leaping; semiaquatic and terrestrial species
01665425-n|turtle|any of various aquatic and land reptiles having a bony shell and flipper-like limbs for swimming
01750526-n|cobra|venomous Asiatic and African elapid snakes that can expand the skin of the neck into a hood
01796799-n|turkey|large gallinaceous bird with fan-shaped tail; widely domesticated for food
01805719-n|pheasant|large long-tailed gallinaceous bird native to the Old World but introduced elsewhere
01809208-n|quail|small gallinaceous game birds
01814978-n|dove|any of numerous small pigeons
01819528-n|parrot|usually brightly colored zygodactyl tropical birds with short hooked beaks and the ability to mimic sounds
01825654-n|cuckoo|any of numerous European and North American birds having pointed wings and a long tail
01861082-n|swan|stately heavy-bodied aquatic bird with very long neck and usually white plumage as adult
01885355-n|koala|sluggish tailless Australian arboreal marsupial with grey furry ears and coat; feeds on eucalyptus leaves and bark
01885711-n|wombat|burrowing herbivorous Australian marsupials about the size of a badger
01892161-n|mole|small velvety-furred burrowing mammal having small eyes and fossorial forefeet
01947031-n|snail|freshwater or marine or terrestrial gastropod mollusk usually having an external enclosing spiral shell
01963100-n|oyster|marine mollusks having a rough irregular shell; found on the sea bed mostly in coastal waters
01973921-n|squid|widely distributed fast-moving ten-armed cephalopod mollusk having a long tapered body with triangular tail fins
01985291-n|lobster|any of several edible marine crustaceans of the families Homaridae and Nephropsidae and Palinuridae
02004729-n|stork|large mostly Old World wading birds typically having white-and-black plumage
02008444-n|ibis|wading birds of warm regions having long slender down-curved bills
02010695-n|heron|grey or white wading bird with long neck and long legs and (usually) long bill
02015503-n|crane|large long-necked wading bird of marshes and plains in many parts of the world
02050268-n|puffin|any of two genera of northern seabirds having short necks and brightly colored compressed bills
02065397-n|whale|any of the larger cetacean mammals having a streamlined body and breathing through a blowhole on the head
02071627-n|dolphin|any of various small toothed whales with a beaklike snout; larger than porpoises
02073946-n|orca|predatory black-and-white toothed whale with large dorsal fin; common in cold seas
02084223-n|walrus|either of two large northern marine mammals having ivory tusks and tough hide over thick blubber
02116752-n|wolf|any of various predatory carnivorous canine mammals of North America and Eurasia that usually hunt in packs
02119787-n|hyena|doglike nocturnal mammal of Africa and southern Asia that feeds chiefly on carrion
02127963-n|cougar|large American feline resembling a lion
02129704-n|lynx|short-tailed wildcats with usually tufted ears; valued for their fur
02132256-n|tiger|large feline of forests in most of Asia having a tawny coat with black stripes; endangered
02232196-n|cricket|leaping insect; male makes chirping noises by rubbing the forewings together
02285853-n|moth|typically crepuscular or nocturnal insect having a stout body and feathery or hairlike antennae
02365657-n|beaver|large semiaquatic rodent with webbed hind feet and a broad flat tail; construct complex dams and underwater lodges
02392753-n|mule|hybrid offspring of a male donkey and a female horse; usually sterile
02393701-n|zebra|any of several fleet black-and-white striped African equines
02439767-n|camel|cud-chewing mammal used as a draft or saddle animal in desert regions
02440903-n|alpaca|domesticated llama with long silky fleece; believed to be a domesticated variety of the guanaco
02447450-n|otter|freshwater carnivorous mammal having webbed and clawed feet and dark brown fur
02449997-n|badger|sturdy carnivorous burrowing mammal with strong claws; widely distributed in the Northern Hemisphere
02489041-n|baboon|large terrestrial monkeys having doglike muzzles
02499544-n|lemur|large-eyed arboreal prosimian having foxy faces and long furry tails
02510652-n|raccoon|an omnivorous nocturnal mammal native to North America and Central America
02535233-n|sardine|any of various small edible herring or related food fishes frequently canned
02537365-n|salmon|any of various large food and game fishes of northern waters; usually migrate from salt to fresh water to spawn`.split('\n').map(s=>s.split('|'));
const visual=`🐩|poodle|animal, dog, fluffy|kaniş|hayvan, köpek
🦝|raccoon|animal, curious, sly|rakun|gri, hayvan, meraklı, sinsi
🐆|leopard|animal, big, cat, predator|leopar|büyük kedi, hayvanat bahçesi, kedigiller
🐎|horse|animal, equestrian, farm, racing||
🫎|moose|alces, animal, antlers, elk|sığın|boynuz, elk, geyik
🫏|donkey|animal, burro, hinny|eşek|hayvan, inatçı, katır, memeli
🦓|zebra|animal, stripe|zebra|çizgili, hayvan, hızlı, şeritli
🦬|bison|animal, buffalo, herd, wisent|bizon|boynuz, bufalo, hayvan, sürü
🐄|cow|animal, farm, milk|inek|büyükbaş hayvan, çiftlik, siyah beyaz, süt
🐑|ewe|animal, baa, farm, female|koyun|çiftlik, küçük baş hayvan, yün
🐐|goat|animal, Capricorn, farm, milk|keçi|burçlar, çiftlik, hayvan, koç
🐪|camel|animal, desert, dromedary, hump|deve|hayvan, hörgüç
🦣|mammoth|animal, extinction, large, tusk|mamut|büyük, diş, fil dişi, hayvan
🐹|hamster|animal, face, pet|hamster|evcil hayvan, hayvan, kemirgen, yüz
🦫|beaver|animal, dam, teeth|kunduz|baraj, diş, hayvan, kemirgen
🐼|panda|animal, bamboo, face|panda|bambu, hayvan, tembel, yüz
🦥|sloth|lazy, slow||
🦦|otter|animal, fishing, playful||
🦘|kangaroo|animal, joey, jump, marsupial|kanguru|avustralya, hayvan, kese
🦃|turkey|bird, gobble, thanksgiving|hindi|hayvan, kuş, şükran günü
🕊️|dove|bird, fly, ornithology, peace|güvercin|barış, kuş, uçma
🦢|swan|animal, bird, cygnet, duckling|kuğu|beyaz, çirkin ördek, gaga
🦤|dodo|animal, bird, extinction, large||
🪶|feather|bird, flight, light, plumage||
🦚|peacock|animal, bird, colorful, ornithology||
🐢|turtle|animal, terrapin, tortoise||
🦎|lizard|animal, reptile||
🐋|whale|animal, beach, ocean|balina|hayvan, okyanus
🪸|coral|change, climate, ocean, reef|mercan|canlı, dalış, deniz, doğa
🐌|snail|animal, escargot, garden, nature||
🐝|honeybee|animal, bumblebee, insect, nature||
🪲|beetle|animal, bug, insect|böcek|haşere, hayvan
🦠|microbe|amoeba, bacteria, science, virus|mikrop|amip, bakteri, bilim, deney
🌹|rose|beauty, elegant, flower, love|gül|aşk, bitki, çiçek
🌱|seedling|plant, sapling, sprout, young||
☘️|shamrock|irish, plant|yonca|bitki, yeşil yaprak
🪨|rock|boulder, heavy, solid, stone|kaya|ağır, çakıl, katı, sert
🌋|volcano|eruption, mountain, nature|yanardağ|doğa, volkan
🥍|lacrosse|ball, goal, sports, stick|lakros|atış, gol, maç, oyun
🛷|sled|luge, sleigh, snow, toboggan|kızak|kar, kaymak
🪁|kite|fly, soar|uçurtma|süzülme, uçma
🛹|||kaykay|kaymak, rampa, spor, tahta
🎷|||saksafon|alet, müzik, müzik aleti
🪕|banjo|music, stringed|banjo|müzik, yaylı
🧵|thread|needle, sewing, spool, string|iplik|dikiş, dikmek, iğne, kırmızı ip
🍇|grapes|Dionysus, fruit|üzüm|gıda, meyve, salkım
🍅|tomato|food, fruit, vegetable|domates|gıda, meyve, sebze
🥦|broccoli|cabbage, wild|brokoli|bitki, gıda, sebze, yabani lahana
🍞|bread|carbs, food, grain, loaf|ekmek|gıda, kahvaltı, restoran, yemek
🍪|cookie|chip, chocolate, dessert, sweet|kurabiye|cookie, gıda, restoran
🥄|spoon|eat, tableware|kaşık|yemek, yemek takımı
🧺|basket|farming, laundry, picnic|sepet|çamaşır, çiftçilik, hasır, piknik
🪟|window|air, frame, fresh, opening|pencere|cam, çerçeve, dışarı bakmak, eşya
🪞|mirror|makeup, reflection, reflector, speculum|ayna|eşya, görüntü, makyaj, reflektör
📚|books|education, fantasy, knowledge, library||
🎒|backpack|bag, bookbag, education, rucksack||
☂️|umbrella|clothing, rain|şemsiye|giyim, hava durumu, yağmur
🧣|scarf|bundle, cold, neck, up|atkı|sıkı giyinmek, soğuk, yaka
👗|dress|clothes, clothing, fancy, shopping|elbise|alışveriş, giyim, şık, tek parça
⌚|watch|clock, time||
🪜|ladder|climb, rung, step|merdiven|adım, aşağı, basamak, çıkmak`.split('\n').map(s=>s.split('|'));
const data={definitions,visual};if(typeof module==='object'&&module.exports)module.exports=data;if(root)root.CrystalClueDataKD05F=data;})(globalThis);
