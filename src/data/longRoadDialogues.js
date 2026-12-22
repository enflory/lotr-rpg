import { LONG_ROAD_BEATS, isRoadBeat } from '../state/longRoadProgress.js';

// Original paraphrases: Fellowship Book I, 11 ("A Knife in the Dark") and 12
// ("Flight to the Ford"). No film staging and no quoted verse; the rhyme and the
// tale are summarised. Each page is at most three lines of forty characters.
/** @type {Record<string, [string, string[]]>} */
const scenes = {
  road_marsh: [
    'Off the Road',
    [
      'Strider turns from the Road. The\nway east is watched, he says, so he\nwill lead them by a rougher path.',
      'STRIDER: We go by way of Midgewater.\nIt is poor country, but no one\nwill be waiting for us there.',
      'The ground softens underfoot. Reeds\ncrowd close on either side, and a\ncloud of midges hangs over the pools.',
      'SAM: Mr. Frodo, do these marshes ever\nend? I am sick of being a supper\nfor midges.',
    ],
  ],
  road_midges: [
    'A night in Midgewater',
    [
      'Evening finds them on a low dry bank\namong the reeds. Strider will not\nhear of a fire in such country.',
      'The midges find them anyway. All night\nthe neekerbreekers shrill in the dark,\nand nobody sleeps.',
      'PIPPIN: Midgewater, indeed! More midges\nthan water! SAM: And what do they eat\nwhen no hobbit is near?',
      'Far off in the East, lights flash and\nleap along the sky. FRODO: Is it\nthunder? STRIDER: No. I cannot tell.',
      'Dawn comes at last. They rise stiff and\nitching. Beyond the reeds a line of\nhills stands up in the East.',
    ],
  ],
  road_hill: [
    'The hill in the wilderness',
    [
      'The marshes end. Hills rise ahead, and\nat the end of the line, a little apart,\none tall cone with a flattened top.',
      'STRIDER: That is Amon Sul, which\nmen call Weathertop. A great watch-\ntower of the North stood on its crown.',
      'STRIDER: It is a dangerous place, for\nthe Enemy’s servants may watch from\nit too. But it gives a far view.',
      'STRIDER: We climb it. A wide view will\nshow us who follows, and more than\nthat we cannot learn sitting here.',
    ],
  ],
  road_rune: [
    'The summit of Weathertop',
    [
      'The hobbits climb the long slope.\nThe crown is a ring of fallen wall\naround a flat, wind-swept floor.',
      'Strider kneels by a flat stone.\nScratched upon it are a letter G\nand three small strokes beside it.',
      'STRIDER: G for Gandalf, and three for\nthe third of October. And there has been\nfire here, fiercer than any campfire.',
      'FRODO: Black specks on the Road! Two\ngoing west, and three to meet them.\nSTRIDER: Down! Keep below the wall.',
      'STRIDER: We will not camp on the\ntop. There is a sheltered dell\nbelow. Come down, before dusk.',
    ],
  ],
  road_fire: [
    'A fire in the dell',
    [
      'Rangers have left firewood in the dell,\nstacked under a rock. STRIDER: Make a\nfire. The Riders do not love it.',
      'They wrap themselves against the cold.\nSam murmurs a verse about Gil-galad,\nand then begs for a tale of the Elves.',
      'STRIDER: Then I will tell of Beren, a\nmortal man, and Tinuviel, daughter of\nan elven king, fairest of all.',
      'He tells of their long road, the\njewel won from a dark throne and\na love that cost her deathlessness.',
      'The moon climbs over the hill. Something\nstirs on the lip of the dell. STRIDER:\nClose in to the fire, all of you!',
    ],
  ],
  road_attack: [
    'The Riders on Weathertop',
    [
      'STRIDER: Face outward. Take a long stick\neach, and hold one end in the fire. They\nsit with their backs to it, and wait.',
      'The air grows cold. Something tall\nand dark stands on the slope. Then\nanother, and another.',
      'Five tall shapes come over the lip.\nMerry and Pippin fall on their faces.\nSam shrinks close to Frodo’s side.',
      'Terror grips Frodo. A voice in his\nmind urges him, more and more\nstrongly, to put on the Ring.',
      'Through the Ring he sees them true:\npale faces, grey robes, silver helms\non grey hair. The tallest is crowned.',
      'The king springs, and his long knife\ngleams. Frodo hears himself cry out a\nname from the songs of the Elves.',
      '“O Elbereth! Gilthoniel!” he cries, and\nstrikes at the feet of the crowned one.\nCold pain pierces his left shoulder.',
      'Strider leaps past him out of the dark,\na flaming brand in either hand. Frodo\ndrags off the Ring, and knows no more.',
    ],
  ],
  road_wound: [
    'Strider and Frodo',
    [
      'Only a slashed black cloak is left on\nthe turf, and a long thin knife. As\nStrider lifts it, the blade melts away.',
      'STRIDER: Your sword hurt only his cloak.\nThe name you cried hurt him more. But\nthe point of this knife was missing.',
      'Sam sits by his master, afraid to\ntouch him. Merry and Pippin lift\ntheir faces; the cold still lingers.',
      'He has leaves he found by their scent in\nthe dark. STRIDER: Athelas. The Men of\nthe West brought it here. It may help.',
      'They will not stay another hour on\nthe hill. By the first grey light\nthey are gone from Weathertop.',
    ],
  ],
  road_athelas: [
    'Athelas',
    [
      'Days pass in weary walking. Frodo\ngrows paler, and the cold in his\nshoulder spreads toward his chest.',
      'Strider stoops beside the way. He has\nfound more of the athelas. It grows only\nwhere his people once lived or camped.',
      'He bruises the leaves in hot water.\nA clean, sweet scent fills the air,\nand Frodo’s pain eases a little.',
      'STRIDER: I am no healer, and the\nwound is worse than any herb can mend.\nOnly Elrond can help him now.',
    ],
  ],
  road_trolls: [
    'Stone in the glade',
    [
      'In a clearing stand three huge trolls.\nOne is stooping, and the other two\nstand staring down at him.',
      'PIPPIN: Trolls! Strider walks up to the\nstooping one. STRIDER: Up, old stone!\nAnd he breaks his stick across it.',
      'FRODO: What are we about? These are the\nvery trolls that Bilbo met! STRIDER: And\none has a bird’s nest behind his ear.',
      'Sam sings of a troll, an old bone, and a\nlad who kicks him and limps ever after.\nFRODO: He made that up himself!',
      'FRODO: There is more in Sam than meets\nthe eye. He will be a wizard yet! SAM:\nI hope not, sir. Nor a warrior neither!',
    ],
  ],
  road_glorfindel: [
    'Hoofbeats on the Road',
    [
      'Hoofs on the Road! They scramble up in\nthe heather. But these are light hoofs,\nand with them comes a ringing of bells.',
      'A white horse, and a rider in a cloak\nof pale grey: an elf-lord, gold-\nhaired, with a face of keen joy.',
      'GLORFINDEL: Mae govannen! I am\nGlorfindel, sent from Rivendell to seek\nyou. Elrond has had word of the Riders.',
      'GLORFINDEL: I drove three of the Riders\nfrom the Bridge, and left a green jewel\nthere as a sign. Five are behind us now.',
      'He looks at Frodo and is grave.\nGLORFINDEL: Your hurt is deep. Take my\nhorse. He will bear you gently.',
      'FRODO: I will not leave my friends in\ndanger! GLORFINDEL: Without you they\nwould be in none. It is you they hunt.',
    ],
  ],
  road_ford: [
    'The Ford of Bruinen',
    [
      'The woods thin. The land tilts down\ntoward a valley, and the sound of\nrunning water.',
      'GLORFINDEL: Across the water is Elrond’s\nland. The Nine must be kept from the\nFord. Come, the road is short now.',
      'Glorfindel lifts Frodo onto his white\nhorse. The wound burns, and the world\nturns grey and far away.',
      'GLORFINDEL: Ride, Frodo, and do not\nlook back. Noro lim, Asfaloth! We\nfollow on foot.',
      'Riders spring out of the trees, and\nmore thunder up behind. Asfaloth bursts\nthrough. Frodo bends low.',
      'Asfaloth flies over the white track.\nThe Riders gain, each hoof a cold\ndrum. Ahead, the water gleams.',
      'Asfaloth plunges through the Ford and\nclimbs the far bank. Frodo turns.\nThe Nine crowd the water’s edge.',
      'CHAPTER FIVE COMPLETE\nThe Nine stand at the Ford, and Frodo\nis alone. Rivendell lies beyond.',
    ],
  ],
};

/** @type {Record<string, import('./types.js').Dialogue>} */
export const LONG_ROAD_DIALOGUES = {};
for (const b of LONG_ROAD_BEATS) {
  const [name, lines] = scenes[b.key];
  LONG_ROAD_DIALOGUES[b.key] = {
    name,
    stages: [
      {
        when: (f) => isRoadBeat(f, b.key),
        lines,
        set: b.flag,
        objective:
          LONG_ROAD_BEATS[LONG_ROAD_BEATS.indexOf(b) + 1]?.objective ??
          'Chapter five complete · the Nine wait at the Ford of Bruinen',
      },
      {
        lines: [
          'There is no more to do here now.\nRecall your objective to find\nthe next step of the journey.',
        ],
      },
    ],
  };
}
Object.assign(LONG_ROAD_DIALOGUES, {
  road_reeds: {
    name: 'The reed-beds',
    lines: [
      'Black pools lie between the reeds.\nSomething chirrups in the stems and\nfalls silent as you pass.',
    ],
  },
  road_pool: {
    name: 'A stagnant pool',
    lines: [
      'The water is still and brown, and\nfilmed with a rainbow skin. No step\nshould go near its edge.',
    ],
  },
  road_bill: {
    name: 'Bill the pony',
    lines: [
      'Bill plods on, ears flat against the\nmidges. Sam murmurs to him and\nsays he has had worse nights.',
    ],
  },
  road_view: {
    name: 'The view from the hill',
    lines: [
      'Brown country runs to every edge of\nthe sky. The Road is a thin pale\nthread, and Bree is out of sight.',
    ],
  },
  road_wall: {
    name: 'Broken wall',
    lines: [
      'Squared stones lie in the turf,\nblackened by old fire. Something great\nwas built here, and it was burnt.',
    ],
  },
  road_bridge: {
    name: 'The Last Bridge',
    lines: [
      'A stone bridge carries the Road over\nthe grey Hoarwell. The builders are\nlong gone, but their work stands.',
    ],
  },
  road_trollhole: {
    name: 'A stone door, ajar',
    lines: [
      'A path of heavy feet ends at a door in\nthe rock. It hangs askew upon a single\ngreat hinge.',
      'Inside is a dry cave, old bones, some\ngreat empty jars and broken pots.',
      'PIPPIN: If this is not a troll-hole,\nthen I never heard of one. Come away!',
      'STRIDER: It is long since anything\nlived here. Look at the dust.',
    ],
  },
  road_beech: {
    name: 'A red-gold beech',
    lines: [
      'Autumn has turned the beeches to\ncopper and flame. Leaves drift down\nsoftly over a cold, dark stream.',
    ],
  },
  road_river: {
    name: 'The Bruinen',
    lines: [
      'The Bruinen runs loud and swift over\nits stones, brown with the hill rains\nand noisy in the dusk.',
    ],
  },
  road_nine: {
    name: 'The far bank',
    lines: [
      'The Riders sit their horses under the\ntrees across the water. They have not\ncrossed yet. Frodo is alone.',
    ],
  },
});
