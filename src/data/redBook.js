// The Red Book: what Frodo saw, as it was afterwards set down.
//
// A page is written when one of its `from` conversations closes, or as soon as
// its `flag` is set. Until then the book shows a blank page and its `clue`,
// which says where to go and look and never what is there. All of the text is
// our own wording of matters in The Lord of the Rings and its appendices.
//
// Shape: { id, ch, title, text, clue, from?: string[], flag?: string }
// tests/redBook.test.js holds every title to 21 letters and every text to the
// size of a page.

/** The six parts of the tale, as the book's own table of contents. */
export const BOOK_CHAPTERS = [
  { n: 1, title: 'Out of the Shire', date: '1401, and 1418' },
  { n: 2, title: 'The Old Forest', date: '25-28 September' },
  { n: 3, title: 'The Barrow-downs', date: '28-29 September' },
  { n: 4, title: 'Bree', date: '29-30 September' },
  { n: 5, title: 'The Long Road', date: '1-20 October' },
  { n: 6, title: 'Rivendell', date: '20 Oct-25 Dec' },
];

/** @type {{id: string, ch: number, title: string, text: string, clue: string, from?: string[], flag?: string}[]} */
export const BOOK_ENTRIES = [
  /* ── I. Out of the Shire ─────────────────────────────────── */
  {
    id: 'party',
    ch: 1,
    title: 'The Party',
    flag: 'prologueDone',
    text: 'On 22 September Bilbo was eleventy-one and Frodo thirty-three, which is when a hobbit comes of age. A hundred and forty-four sat down under the Tree: one Gross, Bilbo called them, and some took it ill. He said he was leaving; and then he was not there.',
    clue: 'Bilbo means to make a speech under the Tree.',
  },
  {
    id: 'ring',
    ch: 1,
    title: 'The One Ring',
    flag: 'metGandalf',
    text: "Plain gold, and cool from the fire. The letters that run round it are Elvish, the tongue is Mordor's. Sauron made it in the Mountain of Fire, put much of his own strength into it, and lost it. Neither Frodo's hearth nor any smith's forge could harm it.",
    clue: 'Gandalf has something to say, and will not say it on the doorstep.',
  },
  {
    id: 'gollum',
    ch: 1,
    title: 'Smeagol',
    flag: 'metGandalf',
    text: 'He came of a small quiet-footed people who lived by the Great River. His friend Deagol found a ring in the river-bed, and Smeagol murdered him for it, because it was his birthday. Bilbo once had the chance to kill him, and pity stayed his hand.',
    clue: 'Gandalf knows who had the Ring before Bilbo.',
  },
  {
    id: 'gaffer',
    ch: 1,
    title: 'The Gaffer',
    from: ['gaffer'],
    text: 'Hamfast Gamgee, of Number Three, Bagshot Row, kept the garden at Bag End for forty years. He knows all there is to know about roots, and potatoes above all. Bilbo taught his Sam his letters, meaning no harm by it.',
    clue: 'Somebody on Bagshot Row will tell you about potatoes.',
  },
  {
    id: 'spoons',
    ch: 1,
    title: "Lobelia's Spoons",
    flag: 'gaveSpoons',
    text: 'Lobelia Sackville-Baggins has wanted Bag End since 1342, when Bilbo came home from his adventure and found her family measuring the rooms. A good many silver spoons went missing that week. He left her a case of them with his compliments, and she took the point, and the spoons.',
    clue: 'One of the presents at Bag End was never handed over.',
  },
  {
    id: 'mathoms',
    ch: 1,
    title: 'Mathoms',
    from: [
      'examine_chest',
      'gift_umbrella',
      'gift_basket',
      'gift_pen',
      'gift_mirror',
      'gift_bookcase',
      'gift_wine',
    ],
    text: "Anything a hobbit has no use for and cannot bear to throw away is a mathom. A great many presents are mathoms, and go round the Shire from birthday to birthday. The museum at Michel Delving is called the Mathom-house. Bilbo's coat of mail was lent to it for a time.",
    clue: 'There is a chest at the foot of a bed in Bag End.',
  },
  {
    id: 'map',
    ch: 1,
    title: "Bilbo's Maps",
    from: ['examine_map', 'examine_desk'],
    text: 'Maps drawn in the Shire go blank soon after the last farm. Bilbo had better ones, and Frodo took to looking at the edges, and to talking with strange dwarves on the Road, and wondering.',
    clue: 'Something hangs on a wall at Bag End.',
  },
  {
    id: 'dragon',
    ch: 1,
    title: 'The Green Dragon',
    from: ['ted', 'examine_settle', 'landlord'],
    text: "The inn at Bywater, where Sam and Ted Sandyman disagreed about walking trees. Sam's cousin Hal had seen one as big as an elm, away beyond the North Moors, and it was walking. Ted held that he had seen an elm.",
    clue: 'They are arguing in the inn at Bywater.',
  },
  {
    id: 'rider',
    ch: 1,
    title: 'The Black Rider',
    flag: 'escapedRider',
    text: 'He sat bowed in the saddle, a tall man wrapped in black, and his face could not be seen. He stopped where the hobbits had left the road, and sniffed. Frodo wished very much to put on the Ring, and did not know that the wish was not his own.',
    clue: 'Hoofs on the road behind. Get in among the ferns.',
  },
  {
    id: 'voice',
    ch: 1,
    title: 'A Stranger in the Row',
    from: ['examine_voice'],
    text: 'On the evening they set out someone in black came to Number Three and asked for Mr. Baggins. The Gaffer sent him on to Buckland and thought no more of it, except that he hissed. Frodo missed that Rider by the length of the lane.',
    clue: 'Before you leave Hobbiton with Sam, listen at the end of the Row.',
  },
  {
    id: 'fox',
    ch: 1,
    title: 'The Fox',
    flag: 'foxSeen',
    from: ['fox_thought'],
    text: 'Three hobbits asleep out of doors under a tree! A fox going through the wood about his own business thought it the queerest thing he had met with, and supposed there was something behind it. There was. He never learned what.',
    clue: 'There is a hollow under the firs in the Woody End, fit to sleep in.',
  },
  {
    id: 'gildor',
    ch: 1,
    title: 'Gildor Inglorion',
    flag: 'metGildor',
    text: 'He was of the House of Finrod, and his company were High Elves, whom few had ever met in the Shire. Their singing drove the Rider away. He called Frodo Elf-friend, fed him, and would not tell him what the Riders were, for fear he should go no further.',
    clue: 'There are voices singing in the Woody End, after the danger is past.',
  },
  {
    id: 'maggot',
    ch: 1,
    title: 'Farmer Maggot',
    flag: 'maggotRide',
    text: 'As a boy Frodo stole his mushrooms, and was beaten, and seen off as far as the Ferry by the dogs. Yet Maggot had turned a Black Rider from his door that same day, gold and all, and drove them to the river himself. Mrs. Maggot sent mushrooms.',
    clue: 'Bamfurlong lies in the Marish. Mind the dogs.',
  },
  {
    id: 'river',
    ch: 1,
    title: 'The Brandywine',
    flag: 'chapter2',
    text: 'The Elves named it Baranduin, for its golden brown. Hobbits first called it the Border-water, and afterwards, for a joke, by a word that meant heady ale. The Ferry is the only crossing for miles. A horse must go ten miles north, to the Bridge.',
    clue: 'Cross the water by the Ferry.',
  },

  /* ── II. The Old Forest ──────────────────────────────────── */
  {
    id: 'conspiracy',
    ch: 2,
    title: 'The Conspiracy',
    flag: 'crickhollowSupper',
    text: 'Merry had known of the Ring for years: he once saw Bilbo vanish to avoid the Sackville-Bagginses. Pippin was in it, and Fatty Bolger, and their chief investigator was Sam, until he was caught under the window and felt himself to be on parole.',
    clue: 'Your friends at Crickhollow are looking pleased with themselves.',
  },
  {
    id: 'baths',
    ch: 2,
    title: 'Three Baths',
    from: ['crickhollow_baths'],
    text: "At Crickhollow there were three tubs and a copper full of boiling water, which Merry had seen to before anything else. Pippin sang Bilbo's bath-song and splashed until there was a fountain, and was made to mop the floor.",
    clue: 'There is steam under one of the doors at Crickhollow.',
  },
  {
    id: 'hedge',
    ch: 2,
    title: 'The High Hay',
    flag: 'hedgeEntered',
    from: ['hedge_gate', 'crickhollow_hedge'],
    text: "The Bucklanders' hedge runs well over twenty miles, from the Bridge to Haysend, to keep the Old Forest out. The Brandybucks have their own way through it: a tunnel lined with brick, and an iron gate, of which Merry had the key.",
    clue: 'A brick tunnel goes under the hedge.',
  },
  {
    id: 'bonfire',
    ch: 2,
    title: 'The Bonfire Glade',
    flag: 'bonfireSeen',
    text: 'The trees once made war on the Hedge: they rooted close by it and bent over the top. The hobbits felled them by hundreds, and burned them here in one great fire. That ended it; but the Forest has not loved hobbits since, and will not grow on this ground.',
    clue: 'Find the open place in the Forest where nothing will grow.',
  },
  {
    id: 'withywindle',
    ch: 2,
    title: 'The Withywindle',
    from: ['river_reeds', 'river_lilies'],
    text: 'It comes down out of the Barrow-downs, brown and slow, and all paths in the Forest bend toward it whether one likes it or not. In Buckland they say that whatever is wrong with the Forest begins in its valley.',
    clue: 'Look closely at the banks of the brown river.',
  },
  {
    id: 'willow',
    ch: 2,
    title: 'Old Man Willow',
    flag: 'willowFreed',
    text: 'Rotten at the core, and still green and strong. His thought had crept out along his roots and twigs until almost every tree between the Hedge and the Downs did as he wished. He put the hobbits to sleep, shut two of them in, and tipped the third in the water.',
    clue: 'Do not go to sleep by the river.',
  },
  {
    id: 'tom',
    ch: 2,
    title: 'Tom Bombadil',
    flag: 'houseWelcomed',
    text: 'Eldest, he calls himself. He came before water ran or trees grew, and can tell of the first rain and the first oak. He is master in that country, and owns none of it. The Elves have a name for him that means oldest and fatherless.',
    clue: 'Someone is singing nonsense along the path. Follow him home.',
  },
  {
    id: 'goldberry',
    ch: 2,
    title: 'Goldberry',
    flag: 'houseSupper',
    from: ['house_supper', 'house_lilies'],
    text: "The River's daughter. When summer goes Tom brings her the last white lilies from a pool far down the Withywindle, to have about her all winter. He met her there first, among the reeds, long ago.",
    clue: 'There is a lady in the house under the hill.',
  },
  {
    id: 'dream',
    ch: 2,
    title: 'Dreams under the Hill',
    flag: 'houseNightOne',
    text: 'Frodo dreamed of a tower of black rock, and an old man lifted from its top by a great eagle. He thought it only a dream. It had happened some days before, and he learned the truth of it at the Council in Rivendell.',
    clue: "Sleep soundly in Tom's house, and heed no nightly noises.",
  },
  {
    id: 'ringtom',
    ch: 2,
    title: 'The Ring and Tom',
    flag: 'houseRing',
    text: 'Tom asked for the Ring, put it on the end of his little finger, and did not disappear. Then he spun it in the air, and the Ring did. When Frodo slipped it on to be sure that it was his, Tom saw him as well as ever, and told him to take it off.',
    clue: 'Tom will ask to see the precious thing.',
  },

  /* ── III. The Barrow-downs ───────────────────────────────── */
  {
    id: 'downs',
    ch: 3,
    title: 'The Barrow-downs',
    from: ['downs_mounds'],
    text: 'Men raised the first of these mounds in the Elder Days, before they came into Beleriand, and the Dunedain of the North buried their own lords here. After the great Plague evil spirits out of Angmar came into the empty barrows, and walk there still.',
    clue: 'There are green mounds to the south of the path.',
  },
  {
    id: 'heather',
    ch: 3,
    title: 'The South Side',
    from: ['downs_heather', 'downs_weathered'],
    text: 'Tom told them to pass the barrows on the west side, and to keep to the green grass. On a clear morning the downs are only turf and wind and thyme, with nothing taller than a stone in all the miles of them.',
    clue: 'Wander a little on the downs while the sun is high.',
  },
  {
    id: 'fog',
    ch: 3,
    title: 'Fog at the Stone',
    flag: 'downsFog',
    text: 'They ate their noon meal against the cool east side of a standing stone, and slept, which they had not meant to do. When they woke the sun was going down into a white sea, and the fog stood round them like a wall.',
    clue: 'A tall stone stands beyond the lookout. It would make a pleasant back-rest.',
  },
  {
    id: 'wight',
    ch: 3,
    title: 'The Barrow-wight',
    flag: 'barrowRescued',
    text: "Cardolan's last prince, killed in 1409 fighting Angmar, may have been buried in this mound. The thing that sat in it was no prince. It had dressed the hobbits in white, and laid one sword across three necks.",
    clue: 'Courage is found under the stone, not above it.',
  },
  {
    id: 'courage',
    ch: 3,
    title: 'The Seed of Courage',
    flag: 'barrowCourage',
    text: 'Even the stoutest and shyest of hobbits has some courage buried in him, and it takes a cold dark place to bring it up. Frodo might have put on the Ring and run. He took up a short sword, and struck at the crawling hand.',
    clue: 'Something is creeping round the corner of the wall.',
  },
  {
    id: 'blades',
    ch: 3,
    title: 'The Barrow-blades',
    flag: 'barrowBlades',
    text: 'Long knives shaped like leaves, with red and gold snakes worked along them. The Men of Westernesse made them for their war with the witch-king of Angmar. Their makers would have been glad to know where one of them would end.',
    clue: 'Tom is choosing something from the heap of treasure.',
  },
  {
    id: 'memory',
    ch: 3,
    title: "A Dead Man's Memory",
    from: ['barrow_memory', 'barrow_broken'],
    text: 'Merry woke with a gold circlet slipping over one eye, and clutched at his breast, and spoke of the men of Carn Dum who came by night, and of a spear in his heart. Then he was himself again, and only puzzled.',
    clue: 'Look about on the green hill, once you are out of the dark.',
  },
  {
    id: 'ponies',
    ch: 3,
    title: 'Fatty Lumpkin',
    flag: 'poniesRecovered',
    text: "Tom's own pony, older and stouter than the rest and seldom ridden. Merry had never named the other five. Tom did, and they would come to nothing else ever after. They had more sense than their masters, and ran from the wight.",
    clue: 'The ponies bolted in the fog. Tom will whistle for them.',
  },
  {
    id: 'dike',
    ch: 3,
    title: 'The Old Dike',
    from: ['road_dike'],
    text: "It was once the boundary of a kingdom, though which and when Tom would not say. The North-kingdom broke into three when its king's sons quarrelled: Arthedain, Rhudaur and Cardolan; and the Road between them was not always at peace.",
    clue: 'A long green wall lies between the downs and the Road.',
  },

  /* ── IV. Bree ────────────────────────────────────────────── */
  {
    id: 'bree',
    ch: 4,
    title: 'Bree',
    flag: 'breeAdmitted',
    from: ['bree_crossroads', 'bree_hill', 'bree_gate'],
    text: 'Men and hobbits share one hill here and get on well, each busy with their own affairs. No other town can say the same. Shire-folk once went there often, and in the Eastfarthing they still have a saying about how strange the news from Bree is.',
    clue: 'Two old roads meet outside a gate.',
  },
  {
    id: 'pony',
    ch: 4,
    title: 'The Prancing Pony',
    flag: 'ponyWelcomed',
    from: ['bree_welcome', 'bree_sign'],
    text: 'Barliman Butterbur, short, fat, bald and red in the face, keeps the inn as his family always has, and is run off his feet from morning to night. Each new thing puts the last one out of his head. Nob and Bob do the running, and there are rooms on the ground floor for hobbits.',
    clue: 'There is a sign with a fat white pony on it.',
  },
  {
    id: 'cow',
    ch: 4,
    title: 'The Cow and the Moon',
    flag: 'breeRingSlip',
    text: "To stop Pippin's tongue Frodo jumped on a table and sang a ridiculous song of Bilbo's about an inn, a fiddling cat and the Man in the Moon. They made him sing it twice. The second time he leapt too high, came down on the mugs, and was not there.",
    clue: 'Pippin is saying too much in the common room.',
  },
  {
    id: 'rangers',
    ch: 4,
    title: 'The Rangers',
    flag: 'striderOffer',
    from: ['bree_locals', 'bree_strider'],
    text: 'Tall dark wanderers who come and go as they please, and are thought in Bree to be odd or worse. Nobody there knew that they were the last of the Dunedain of the North, or how many things had been kept from the gate, or by whom.',
    clue: 'Ask the Bree-folk about the man in the corner.',
  },
  {
    id: 'letter',
    ch: 4,
    title: "Gandalf's Letter",
    flag: 'gandalfLetter',
    text: "It was written on Midyear's Day, told Frodo to be out of Bag End by the end of July, and never left the inn, for Butterbur forgot it. It has three postscripts, and a verse to know the real Strider by. Bilbo made the verse, though Gandalf did not think to say so.",
    clue: 'Butterbur has remembered something, three months late.',
  },
  {
    id: 'breath',
    ch: 4,
    title: 'The Black Breath',
    flag: 'breeMerryReturned',
    text: 'Merry went out for a sniff of air and followed one of them down the lane. He thought he had fallen into deep water. Daylight shows the Riders little. What they carry is fear, and it weighs most in the dark, and on anyone who is alone.',
    clue: 'Merry has not come back from his walk.',
  },
  {
    id: 'crickhollow',
    ch: 4,
    title: 'Fear! Fire! Foes!',
    flag: 'breeMorning',
    text: 'That same night they came to Crickhollow. Fatty Bolger saw a shape move under the trees, and ran for it by the back door. So the Horn-call of Buckland was blown, for the first time since the Fell Winter, when there were white wolves on the frozen river.',
    clue: 'Lie quiet until morning. Others are not so lucky tonight.',
  },
  {
    id: 'bill',
    ch: 4,
    title: 'Bill the Pony',
    flag: 'billBought',
    text: 'Twelve silver pennies, three times what the poor half-starved beast was worth. Butterbur paid it himself, and it was a blow to him. Ferny lost by the bargain in the end: the pony grew fat and glossy, and loved Sam, and had more sense than most people.',
    clue: 'Somebody in Bree will sell you a pony, for a price.',
  },
  {
    id: 'ferny',
    ch: 4,
    title: 'Bill Ferny',
    flag: 'chapter4Complete',
    text: "He has a sallow face, a sneer and a house behind a thick hedge, and there is little he will not sell, or tell, for money. He and a squint-eyed southerner had been very interested in the song. He got one of Sam's apples on the nose. Sam was sorry to waste the apple.",
    clue: 'Take the East Road out of Bree, and keep an apple handy.',
  },

  /* ── V. The Long Road ────────────────────────────────────── */
  {
    id: 'midges',
    ch: 5,
    title: 'Neekerbreekers',
    flag: 'midgesEndured',
    from: ['road_midges', 'road_reeds', 'road_pool'],
    text: "Sam's word for what lives in the reeds of the Midgewater Marshes and says neek-breek all night long. They are some evil relative of the cricket. He wondered, too, what the midges dined on when no hobbit came.",
    clue: 'Nobody sleeps well in the Midgewater Marshes.',
  },
  {
    id: 'lights',
    ch: 5,
    title: 'Lights in the East',
    flag: 'hillSighted',
    from: ['road_hill', 'bree_horizon'],
    text: 'From the marshes they saw flashes low in the east, as if a storm were striking upward, and could not guess at them. It was Gandalf, beset on Weathertop by the Riders, three nights before they came there themselves.',
    clue: 'Look ahead to the hills when you are out of the marsh.',
  },
  {
    id: 'amonsul',
    ch: 5,
    title: 'Amon Sul',
    from: ['road_view', 'road_wall'],
    text: 'The old name of Weathertop. Here was the great watch-tower of the North-kingdom, where Elendil stood looking for Gil-galad to come out of the West. Three realms quarrelled for it, and the armies of Angmar burned it.',
    clue: 'Climb to the ring of stones on Weathertop, and look about you.',
  },
  {
    id: 'rune',
    ch: 5,
    title: 'A Scratched Stone',
    flag: 'runeRead',
    text: 'Scratched on the stone were a rune for G and three strokes. Strider guessed that Gandalf had been there on the third of October, and in such haste or danger that he could write no more. He was right on both counts.',
    clue: 'One stone on the cairn is whiter than the rest.',
  },
  {
    id: 'tinuviel',
    ch: 5,
    title: 'Beren and Luthien',
    flag: 'fireTale',
    text: "She was an Elf and a king's daughter, he a mortal man with a price on his head. Together they took a jewel from the crown of the Enemy. She chose to die that she might follow him. Strider told it by the fire, and did not say that it was his own tale also.",
    clue: 'Strider will tell a story in the dell, if there is a fire.',
  },
  {
    id: 'pale',
    ch: 5,
    title: 'The Pale King',
    flag: 'wraithsCame',
    text: 'With the Ring on, Frodo saw what the black cloaks hid: pale faces, eyes without pity, long grey robes, silver helmets, bare blades. The tallest had a crown on his helm. He was the lord of the Nine, and had once ruled in Angmar.',
    clue: 'There are five of them on the lip of the dell.',
  },
  {
    id: 'knife',
    ch: 5,
    title: 'The Morgul-knife',
    flag: 'frodoWounded',
    text: 'Strider held up the long thin blade, and in the growing light it melted and went off like smoke. The tip had broken in the wound and was working inward. Those it reaches are not killed. They fade, and become a lesser thing of the same kind as the Riders, and their slave.',
    clue: 'Something is lying in the grass where the Rider stood.',
  },
  {
    id: 'athelas',
    ch: 5,
    title: 'Athelas',
    flag: 'athelasFound',
    text: "Kingsfoil, country people call it, and think no more of it than that it smells sweet. It came over the Sea with the Men of Numenor, and is found only by their old dwellings and camps. It eased the cold in Frodo's side. It could do no more.",
    clue: 'Strider is looking for a leaf by the roadside.',
  },
  {
    id: 'bridge',
    ch: 5,
    title: 'The Last Bridge',
    from: ['road_bridge'],
    text: 'Here the Road goes over the Hoarwell, which the Elves call Mitheithel. Strider went ahead and found no foe, but a pale green jewel laid in the mud. He took it for a token that they might cross. Glorfindel had left it there for them.',
    clue: 'Stop on the bridge in the Trollshaws.',
  },
  {
    id: 'trolls',
    ch: 5,
    title: 'Bert, Tom and William',
    flag: 'trollsSeen',
    text: "Bilbo's trolls, still standing where the dawn caught them quarrelling over how to cook thirteen dwarves. There was an old bird's nest behind one stone ear. Frodo said that they were all forgetting their family history.",
    clue: 'Pippin has seen something in a glade, and has come back faster than he went.',
  },
  {
    id: 'glorfindel',
    ch: 5,
    title: 'Glorfindel',
    flag: 'glorfindelMet',
    text: "An Elf-lord of the house of Elrond, golden-haired, with bells on his horse's bridle. He had been nine days on the Road looking for them, and had met three of the Riders at the Bridge and driven them off. His white horse is Asfaloth.",
    clue: 'There are light bells on the Road, and quick hoofs.',
  },

  /* ── VI. Rivendell ───────────────────────────────────────── */
  {
    id: 'flood',
    ch: 6,
    title: 'The Flood',
    flag: 'rivendellWoke',
    text: "Elrond has power over the river of his valley, and he bade it rise against the Nine. The white horses with white riders on the crests of the waves were Gandalf's own idea, and so were the boulders. He was rather pleased with the horses.",
    clue: 'Ask Gandalf what became of the Riders, when you wake.',
  },
  {
    id: 'house',
    ch: 6,
    title: 'The Last Homely House',
    from: ['rv_window', 'rv_garden', 'rv_falls', 'rv_bridge'],
    text: 'Elrond founded Imladris in the Second Age, when Sauron laid Eregion waste. Bilbo had always said there was no better house for eating, or sleeping, or songs, or tales, or for doing nothing whatever. Weariness and fear do not last long in it.',
    clue: 'Walk in the gardens, or lean out of a window.',
  },
  {
    id: 'arwen',
    ch: 6,
    title: 'Arwen Undomiel',
    flag: 'feastHeld',
    from: ['arwen', 'rv_feast'],
    text: "Elrond's daughter, of whom the Elves say that Luthien's beauty has come back in her. She had been long in Lorien, with her mother's kin. Few mortals had yet looked on her. Strider stood beside her, and Frodo wondered.",
    clue: 'There is a lady under a canopy at the feast.',
  },
  {
    id: 'gloin',
    ch: 6,
    title: 'News of the Mountain',
    from: ['gloin'],
    text: 'Gloin was one of the thirteen who went with Bilbo. Dain is still King under the Mountain, and past two hundred and fifty. But thirty years ago Balin went to Moria with Ori and Oin, and for a long time now there has been no word.',
    clue: 'Sit by the old dwarf with the white beard.',
  },
  {
    id: 'earendil',
    ch: 6,
    title: "Bilbo's Song",
    flag: 'hallOfFire',
    text: "Bilbo made verses about Earendil in the very house of Earendil's son. Strider thought it a cheek, and said it was Bilbo's affair; his only help was to insist on a green stone. The Elves asked to hear it again. They could not tell which lines were Strider's.",
    clue: 'Someone small is dozing by the great hearth.',
  },
  {
    id: 'bane',
    ch: 6,
    title: "Isildur's Bane",
    flag: 'councilOpened',
    text: "With the stump of his father's sword Isildur cut the Ring from Sauron's finger, and would not cast it in the fire, though Elrond stood by and urged it. He kept it, and it betrayed him in the Great River. Elrond has a long memory.",
    clue: 'Elrond has called a Council on the porch above the river.',
  },
  {
    id: 'sword',
    ch: 6,
    title: 'The Broken Sword',
    flag: 'councilTales',
    text: 'Narsil broke under Elendil when he fell. His heirs have carried the pieces ever since, and Aragorn laid them on the table. Before the Company left the smiths of the Elves made it new, and set Sun, Moon and seven stars upon the blade. He named it Anduril.',
    clue: 'Boromir has come a hundred and ten days for the answer to a dream.',
  },
  {
    id: 'saruman',
    ch: 6,
    title: 'Many Colours',
    flag: 'councilTales',
    text: 'Saruman was the White, and head of the order. When Gandalf came to Orthanc his robe seemed woven of all colours, and changed as he moved. He offered a share in the Ring, or a high cold prison. Gwaihir the Windlord ended that conversation.',
    clue: 'Gandalf will tell the Council why he was late.',
  },
  {
    id: 'bearer',
    ch: 6,
    title: 'The Ring-bearer',
    flag: 'ringBearerChosen',
    text: 'The noon-bell rang, and nobody spoke. Frodo wanted nothing so much as to stay there in peace with Bilbo. When he did speak he was surprised to hear it. He said that he would take the Ring, but that he did not know the way.',
    clue: 'The Council has run out of words.',
  },
  {
    id: 'sting',
    ch: 6,
    title: "Bilbo's Gifts",
    flag: 'giftsGiven',
    text: 'Sting, an old Elvish blade that shines when orcs are near; and the small coat of dwarf-mail that Thorin gave. Bilbo asked him to wear it under his jacket and tell nobody. He had also hoped, a little, that someone would finish his book.',
    clue: 'Bilbo has something for you in his room.',
  },
  {
    id: 'nine',
    ch: 6,
    title: 'The Nine Walkers',
    flag: 'chapter6Complete',
    text: 'Elrond chose nine, to be set against the Nine who ride. They went lightly armed, meaning to hide and not to fight. Boromir blew his horn on the doorstep and was asked not to do it again. They went at dusk on 25 December. Sam had forgotten the rope.',
    clue: 'The Company gathers at the southern gate.',
  },
];

const byId = new Map(BOOK_ENTRIES.map((e) => [e.id, e]));
export const bookEntry = (id) => byId.get(id);

/** Has this page been written? @param {any} e @param {Record<string, boolean>} flags @param {Record<string, boolean>} collected */
export const pageWritten = (e, flags, collected) =>
  !!collected[`book:${e.id}`] || (!!e.flag && !!flags[e.flag]);

/**
 * Write whatever the story has earned since last time. Marks each page in
 * `collected` (the v1 save keeps unknown keys) and returns the new ones.
 * @param {Record<string, boolean>} flags
 * @param {Record<string, boolean>} collected mutated
 * @param {string|null} [closed] the conversation that has just ended
 */
export function writePages(flags, collected, closed = null) {
  const fresh = [];
  for (const e of BOOK_ENTRIES) {
    if (collected[`book:${e.id}`]) continue;
    if ((e.flag && flags[e.flag]) || (closed && e.from?.includes(closed))) {
      collected[`book:${e.id}`] = true;
      fresh.push(e);
    }
  }
  return fresh;
}

/** @param {Record<string, boolean>} collected @param {number} [ch] */
export const pagesWritten = (collected, ch) =>
  BOOK_ENTRIES.filter((e) => (!ch || e.ch === ch) && collected[`book:${e.id}`]).length;

/** The part of the tale the story has reached, whether or not anything is written in it. */
export function currentChapter(flags) {
  if (flags.chapter5Complete) return 6;
  if (flags.chapter4Complete) return 5;
  if (flags.chapter3Complete) return 4;
  if (flags.chapter3) return 3;
  if (flags.chapter2) return 2;
  return 1;
}

/* ── the map ─────────────────────────────────────────────── */
// Places in the order the tale comes to them. `x`/`y` are in the map's own
// pixels (430 × 262). Names, order and dates are the book's; the distances are
// drawn to fit the page.
/** @type {{id: string, name: string, zones: string[], x: number, y: number, label: [number, number], when: string, note: string}[]} */
export const PLACES = [
  {
    id: 'hobbiton',
    name: 'Hobbiton',
    zones: ['shire', 'bagend', 'greendragon'],
    x: 62,
    y: 118,
    label: [-26, -24],
    when: '23 September',
    note: 'Bag End, at the top of the Hill. They left at dusk, on foot.',
  },
  {
    id: 'woodyend',
    name: 'Woody End',
    zones: ['woodyend'],
    x: 92,
    y: 150,
    label: [-74, 2],
    when: '24 September',
    note: 'Where a Rider sniffed at the wind, and the Elves went by singing.',
  },
  {
    id: 'ferry',
    name: 'The Ferry',
    zones: ['marish'],
    x: 120,
    y: 142,
    label: [-26, 28],
    when: '25 September',
    note: 'Mushrooms at Bamfurlong, then fog, and the dark river.',
  },
  {
    id: 'crickhollow',
    name: 'Buckland',
    zones: ['crickhollow', 'crickhollowhouse', 'hedgetunnel'],
    x: 137,
    y: 128,
    label: [-10, -34],
    when: '25 September',
    note: 'A house, a hot supper, and no secrets left.',
  },
  {
    id: 'oldforest',
    name: 'Old Forest',
    zones: ['forestgate', 'forestheart', 'withywindle'],
    x: 158,
    y: 158,
    label: [-30, 36],
    when: '26 September',
    note: 'All its paths bend down toward the Withywindle.',
  },
  {
    id: 'tom',
    name: 'Tom Bombadil',
    zones: ['tomclearing', 'tomhouse'],
    x: 180,
    y: 142,
    label: [12, 12],
    when: '26-28 September',
    note: 'Under the hill, two nights, while it rained.',
  },
  {
    id: 'downs',
    name: 'Barrow-downs',
    zones: ['downs', 'barrow', 'barrowhill', 'eastroad'],
    x: 190,
    y: 118,
    label: [26, 4],
    when: '28-29 September',
    note: 'Green mounds, each with a stone tooth. They slept, and should not have.',
  },
  {
    id: 'bree',
    name: 'Bree',
    zones: ['breegate', 'bree', 'ponycommon', 'ponyparlour', 'ponyrooms', 'breeroad'],
    x: 216,
    y: 98,
    label: [8, 8],
    when: '29-30 September',
    note: 'Where the Greenway meets the East Road. Good beer, bad company.',
  },
  {
    id: 'midgewater',
    name: 'Midgewater',
    zones: ['midgewater'],
    x: 246,
    y: 82,
    label: [-28, -24],
    when: '2-4 October',
    note: 'Two nights without sleep. There were lights in the east.',
  },
  {
    id: 'weathertop',
    name: 'Weathertop',
    zones: ['weathertop'],
    x: 280,
    y: 92,
    label: [2, 18],
    when: '6 October',
    note: 'Amon Sul. Here Frodo put on the Ring, and was wounded.',
  },
  {
    id: 'trollshaws',
    name: 'Trollshaws',
    zones: ['trollshaws'],
    x: 348,
    y: 84,
    label: [-28, -34],
    when: '13-18 October',
    note: 'Beyond the Last Bridge. Old towers, stone trolls, and a white horse.',
  },
  {
    id: 'ford',
    name: 'The Ford',
    zones: ['bruinen'],
    x: 384,
    y: 100,
    label: [-36, 12],
    when: '20 October',
    note: 'He turned at the water and faced all Nine of them.',
  },
  {
    id: 'rivendell',
    name: 'Rivendell',
    zones: ['rivendell', 'rivendellroom', 'rivendellhall'],
    x: 402,
    y: 78,
    label: [-42, -42],
    when: '20 October',
    note: 'The Last Homely House east of the Sea.',
  },
];

/**
 * How many places are inked in. The road is one line, so being anywhere on it
 * means every place before it was passed: an older save fills in by itself.
 * @param {Record<string, boolean>} collected @param {string} [here] the zone now
 */
export function placesReached(collected, here) {
  let n = 0;
  PLACES.forEach((p, i) => {
    if (p.zones.some((z) => z === here || collected[`been:${z}`])) n = i + 1;
  });
  return n;
}

/* ── setting a page ──────────────────────────────────────── */
export const PAGE_COLS = 25;
export const PAGE_ROWS = 18;
const CAPITAL_COLS = 3; // the red initial takes this much of the first two lines

/** Break a page into lines, leaving room for the red initial. @param {string} text @param {boolean} [capital] */
export function layoutPage(text, capital = false) {
  const words = (capital ? text.slice(1) : text).split(' ');
  const lines = [''];
  const room = () => PAGE_COLS - (capital && lines.length <= 2 ? CAPITAL_COLS : 0);
  for (const word of words) {
    const last = lines[lines.length - 1];
    if (!last) lines[lines.length - 1] = word;
    else if (last.length + 1 + word.length <= room()) lines[lines.length - 1] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}
