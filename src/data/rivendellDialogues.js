import { carrySpeech } from './speakers.js';
import { RIVENDELL_BEATS, DONE, isRvBeat, councilNow } from '../state/rivendellProgress.js';

// Original paraphrases: Fellowship Book I ch. 12 and Book II ch. 1–3. No film
// staging; poems and songs are summarised, never quoted. Each page is wrapped to
// at most three lines of forty characters (the tests hold every page to that).

/** Wrap one page of prose to the dialogue box: 40 columns, 3 rows at most. */
export function wrap(text, width = 40) {
  const out = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (next.length > width && line) {
        out.push(line);
        line = word;
      } else line = next;
    }
    if (line) out.push(line);
  }
  return out.join('\n');
}
/**
 * Split prose into pages that fit the box. A page breaks after a sentence where
 * it can, and inside one only if a single sentence is longer than three rows.
 */
function fit(text) {
  const sentences = text.match(/[^.!?]+[.!?]+["”’]?\s*|[^.!?]+$/g) ?? [text];
  const out = [];
  let page = '';
  const rows = (t) => wrap(t).split('\n').length;
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (rows(page ? `${page} ${sentence}` : sentence) <= 3)
      page = page ? `${page} ${sentence}` : sentence;
    else {
      if (page) out.push(wrap(page));
      page = sentence;
      while (rows(page) > 3) {
        const cut = wrap(page).split('\n');
        out.push(cut.slice(0, 3).join('\n'));
        page = cut.slice(3).join(' ');
      }
    }
  }
  if (page) out.push(wrap(page));
  return out;
}

/** Named pages the choreography hangs on: PAGE.rv_flood.sword is a page index. */
export const PAGE = {};
/**
 * Items are text, or [id, text] to name the first page of that text.
 * @param {string} key
 * @param {(string | [string, string])[]} items
 */
function pagesOf(key, items) {
  const lines = [];
  PAGE[key] = {};
  for (const item of items) {
    const [id, text] = Array.isArray(item) ? item : [null, item];
    if (id) PAGE[key][id] = lines.length;
    lines.push(...carrySpeech(fit(text)));
  }
  return lines;
}
const pages = (...texts) => texts.flatMap((text) => carrySpeech(fit(text)));

/** @type {Record<string, [string, string[]]>} */
const scenes = {
  rv_flood: [
    'The Nine at the Ford',
    pagesOf('rv_flood', [
      [
        'turn',
        'On the far bank Frodo turns. Asfaloth trembles under him. The Nine sit their horses at the water’s edge, black and still.',
      ],
      'The Riders’ will is on Frodo, bidding him come back, and he can scarcely stir. FRODO: Go back! Go home to Mordor, and leave me be! It comes out thin and high, hardly a voice at all.',
      'They halt. But he is not Tom Bombadil, and they do not obey him. They laugh, and it is a cruel sound, and they bid him come away with them.',
      ['enter', 'Then the foremost spurs his horse into the stream.'],
      [
        'sword',
        'FRODO: By Elbereth, and by Luthien! You shall not have it, nor me either! With his last strength he reaches for his sword.',
      ],
      [
        'ride',
        'The leader stands in his stirrups and lifts his hand. Frodo’s tongue fails him. His sword snaps, and drops from his shaking fingers.',
      ],
      [
        'roar',
        'Then a roaring comes down the valley: a rush of waters, rolling many stones. The Ford begins to rise.',
      ],
      [
        'horses',
        'Out of the flood come waves like white horses with shining riders, and the Nine are swept into the stream.',
      ],
      [
        'dark',
        'Frodo sees a figure of shining white, and behind it small dim shapes that wave red flames. Then darkness takes him.',
      ],
    ]),
  ],
  rv_wake: [
    'The house of Elrond',
    pagesOf('rv_wake', [
      [
        'open',
        'Frodo wakes in a soft bed. Sunlight lies along the ceiling, and he hears the sound of falling water.',
      ],
      [
        'sit',
        'FRODO: What place is this? Is it morning? GANDALF: It is, and half gone. You are in Elrond’s house, and today is the twenty-fourth of October.',
      ],
      'FRODO: Gandalf! You never came to see us off. GANDALF: I was held captive. You shall hear it all tomorrow, and not before.',
      'GANDALF: You have lain here for days. A splinter of the Riders’ blade worked toward your heart. Elrond drew it out.',
      [
        'gandalf',
        'GANDALF: A little longer and you would have become a wraith like them, and a servant of the Dark Lord.',
      ],
      'FRODO: And the water? GANDALF: That was Elrond’s doing. But you may have noticed white horses in it, with shining riders. Those were mine.',
      'Gandalf looks at him closely. A faint clearness hangs about him, most of all about the left hand. What will come of it even the wizard cannot say. A kind of lamp, perhaps, for those able to see it.',
      [
        'sam',
        'Sam runs in and strokes Frodo’s left hand, and goes red. SAM: Why, it’s warm! Your hand, I mean, sir. Night after night it was like holding a stone.',
      ],
      [
        'rest',
        'FRODO: Dear Sam. GANDALF: Rest, both of you. There is a feast tonight, and you are to be the guest of it. PIPPIN, outside: Make way for the Lord of the Ring! GANDALF: Hush! He is not Frodo.',
      ],
    ]),
  ],
  rv_feast: [
    'The feast',
    pagesOf('rv_feast', [
      [
        'hall',
        'The hall is full of light and the low sound of voices. Lamps hang from the carven beams between the pillars.',
      ],
      [
        'welcome',
        'ELROND: Welcome to my house, Frodo. You have borne a great deal, and we are glad to see you at table.',
      ],
      'On either side of Elrond sit Gandalf and Glorfindel, his golden hair shining. Frodo had seen a rider on the road. Here he sees one of the mighty.',
      [
        'arwen',
        'Midway down the board, beneath a canopy, sits a lady: Arwen, Elrond’s daughter, dark-haired and grey-eyed. She looks young, until she looks at you.',
      ],
      [
        'gloin',
        'Beside Frodo sits a Dwarf in white, with a silver belt. GLOIN: Gloin at your service. FRODO: Frodo Baggins, at yours and your family’s.',
      ],
      'GLOIN: I went with your uncle to the Mountain. We have fountains there now, and Dale is rebuilt. As for Bombur, it takes six young dwarves to lift him to table!',
      'FRODO: And Balin, and Ori, and Oin? The smile goes out of Gloin’s face. GLOIN: We have no news of them. But this is a feast. Ask me about Dale again!',
      [
        'strider',
        'Sam had wanted to wait on his master, and was told he was a guest tonight. Of Strider there is no sign at any table.',
      ],
      [
        'end',
        'GANDALF: Come along to the next hall. A fire burns there all the year round. And someone is waiting beside it who has asked after you more than once.',
      ],
    ]),
  ],
  rv_song: [
    'The Hall of Fire',
    pagesOf('rv_song', [
      [
        'fire',
        'The Hall of Fire is quiet. A great fire burns between carven pillars, and only a few lamps are lit.',
      ],
      [
        'elrond',
        'Elrond goes to a small dark figure on a stool by a pillar, with a cup and some bread beside it. He bids it wake.',
      ],
      [
        'reunion',
        'It lifts its head, and Frodo knows that face. FRODO: Bilbo! BILBO: There you are, my boy, and all in one piece! I told them you would get here, and I was right.',
      ],
      'FRODO: Why were you not at the feast? BILBO: I am never much of a one for feasts these days. I sit and think. I have been making a song.',
      [
        'peep',
        'They talk of the Shire, and of all that had befallen. Then Bilbo leans close. BILBO: Is it on you now? I hear so much about it. Let me have one more look, only a small one.',
      ],
      [
        'shadow',
        'Frodo draws out the chain, slowly. Something dark seems to come down between them, and it is not Bilbo he sees, but a small, shrivelled, greedy thing with its fingers stretched out.',
      ],
      'He could strike it. Then Bilbo sees his face, and rubs his own eyes. BILBO: No. Hide it away, my boy. Now I see what I left you with, and I wish I had not. One never does reach the last page, does one?',
      [
        'strider',
        'Strider stands by them in dark green. BILBO: There you are at last, Dunadan! STRIDER: Elrond’s sons are back, with news I had to hear. Now, which verse is giving you trouble?',
      ],
      [
        'recite',
        'Then Bilbo stands up and chants it to the hall of Elves: of Earendil the mariner, who sailed beyond the shadows to seek help for the world.',
      ],
      'The verses run on, of a ship, a jewel on a mariner’s brow and a lamp lit in the western heavens. Frodo’s eyes close.',
      [
        'lindir',
        'LINDIR: Sing it again! And which lines were the Dunadan’s? To our ears one mortal sounds much like another. BILBO: A Man and a hobbit! Then I think less of your ears than I did.',
      ],
      'BILBO: Between ourselves, Frodo, nearly all of it is mine. He would have a green stone in it, and gave no reason. For the rest, he told me that if I dared sing of Elrond’s father at Elrond’s own fire, I must answer for it.',
      [
        'sleep',
        'They slip away to talk of small quiet things, until Sam puts his head in. SAM: Excuse me, sirs, but Mr. Frodo was flat on his back this morning, and the Council sits first thing.',
      ],
    ]),
  ],
  rv_council1: [
    'The Council of Elrond',
    pagesOf('rv_council1', [
      [
        'dawn',
        'Morning on the porch above the river. The sun climbs over the far mountains, and the dew glitters on the yellow leaves.',
      ],
      'Elrond sits among them with Gandalf at his side. Elves, Dwarves and Men have come from far away. Frodo is called to a seat near.',
      'ELROND: You are called, friends, for a matter that touches every people under the sun. Hear one another, and let none speak alone.',
      [
        'gloin',
        'GLOIN: Dain sent me with grave news. A messenger from the Dark Land came to Erebor, offering rings and friendship.',
      ],
      'GLOIN: He asked after hobbits. One of them was a thief, he said, and had stolen a little ring, the least of rings. Twice he has come back for an answer. I am sent to warn Bilbo that he is sought.',
      'GLOIN: And near thirty years ago Balin went to Moria, to win it back. At first the news was good. Then it stopped, and we have heard nothing since.',
      [
        'history',
        'ELROND: The Enemy seeks the One Ring. Hear its tale now, for it is not told in Mordor.',
      ],
      'ELROND: In the Second Age Sauron forged it in the Mountain of Fire. Elves and Men rose against him: the Last Alliance.',
      'ELROND: I was there, on the slopes of Orodruin. Gil-galad died, and Elendil, and Sauron was thrown down with them. Then Isildur took the Ring from the Enemy’s hand.',
      'ELROND: Isildur would not destroy it. It betrayed him at the Gladden Fields and was lost in the great river for an age.',
      [
        'boromir',
        'A pause falls. At the edge of the ring a tall, dark-haired Man rises, proud and stern. The next voice is Boromir’s.',
      ],
    ]),
  ],
  rv_council2: [
    'The Council of Elrond',
    pagesOf('rv_council2', [
      [
        'boromir',
        'BOROMIR: I come from Gondor, which stands against the Dark Land. In a dream my brother and I heard a voice: seek the Sword that was broken.',
      ],
      'BOROMIR: It spoke of Imladris, of Isildur’s Bane, and of a Halfling who should stand forth. I have ridden many days to find it.',
      [
        'aragorn',
        'Aragorn rises and lays a broken blade on the stone. ARAGORN: Here is the Sword that was Broken. I am Isildur’s heir.',
      ],
      'BOROMIR: If that Sword has truly come back out of the shadow, it may help us yet. But is the man who bears it all that he claims?',
      [
        'verse',
        'Bilbo bursts out with a verse he made himself, long ago, about a wanderer who is not lost. ARAGORN: My people guard lands that never heard our name. Now the Sword shall be made again.',
      ],
      [
        'bilbo',
        'Bilbo tells how he came by the Ring, truly this time, and begs pardon of those who once heard it otherwise. He tells it riddle after riddle, until Elrond has to lift a hand.',
      ],
      [
        'ring',
        'GANDALF: Bring out the Ring, Frodo! He is loth to show it, and loathes the touch of it. Slowly he draws up the chain and holds it where all may see.',
      ],
      [
        'bane',
        'ELROND: Behold Isildur’s Bane! Boromir leans forward, and something wakes in his look. Frodo’s hand shakes until he may put it away.',
      ],
      [
        'saruman',
        'GANDALF: I sought the Ring’s tale with Saruman, whom I trusted most. But Saruman has turned. He holds Orthanc, and he too wants the Ring.',
      ],
      'GANDALF: He held me prisoner on the pinnacle. Gwaihir the Eagle bore me away. After that I rode hard, but days were lost. That is why I was late.',
      'GANDALF: Gollum was taken by the Enemy’s servants and made to speak. That is how the Nine learned the name Baggins, and the Shire.',
      [
        'legolas',
        'LEGOLAS: I am Legolas, from my father’s halls in Mirkwood. Gollum, whom Aragorn gave into our keeping, has slipped his guards. I came to tell you.',
      ],
    ]),
  ],
  rv_council3: [
    'The Council of Elrond',
    pagesOf('rv_council3', [
      [
        'debate',
        'Long they debate what is to be done. Some would send the Ring over the Sea, some would hide it, some would use it.',
      ],
      'BOROMIR: I hear of nothing but hiding it and breaking it. Here is strength, put into our hands when we most lack it. Why should we not wield it, and win?',
      'ELROND: It could be used, and there is the peril. Whoever threw down Sauron by it would set himself on Sauron’s throne. I will not take it, even to hide it. GANDALF: Nor I.',
      'ERESTOR: Then we have but two courses: hide it or unmake it. Let it go to Tom Bombadil, who is master of himself. GANDALF: He would lose it or forget it. It means nothing to him.',
      'Some would cast it into the Sea. GANDALF: Neither sea nor deep place will keep it. It must be unmade.',
      'ELROND: There is one way only: to cast it into the Fire of Orodruin, in Mordor, where it was made. The road is long and the choice hard.',
      [
        'offer',
        'BILBO: Very well, I can take a hint. An old hobbit picked the thing up, and an old hobbit must put it back. Shall I pack tonight? No one laughs. GANDALF: Bravely said, Bilbo. But it has passed to another, and the road with it.',
      ],
      [
        'silence',
        'The noon-bell rings from the house. No one stirs, and no one answers. A great dread falls on Frodo, and a longing to stay here at Bilbo’s side.',
      ],
      [
        'speak',
        'At last, unwilling, Frodo speaks into the silence. FRODO: I will take the Ring, though I do not know the way.',
      ],
      'ELROND: I believe this has been yours to do from the beginning, Frodo. I would not have ordered it. Since you offer, I tell you that you do well.',
      [
        'sam',
        'A voice breaks in. It is Sam, who has been on the floor in the corner the whole morning, and nobody noticed. SAM: Not by himself, sir! You’d never let him go by himself!',
      ],
      [
        'end',
        'ELROND: He shall have you, at any rate. I see that a closed council does not keep you from his heels. Sam goes red, and sits. SAM: Well, now we’re in it, Mr. Frodo, up to the neck!',
      ],
    ]),
  ],
  rv_weeks: [
    'The turning of the year',
    pagesOf('rv_weeks', [
      [
        'fall',
        'The days go by in Rivendell, and the autumn gold fades. Leaves fall from the beeches, and a cold wind comes down from the mountains.',
      ],
      [
        'scouts',
        'Elrond’s scouts go out to the four quarters and come back one by one in the dark of the year.',
      ],
      'Eight of the black horses were found drowned below the Ford, and on the rocks one tattered cloak. Of the Riders themselves there is no other sign.',
      'Low in the South one red star shines at night, and watches over the brink of the valley like an eye that does not sleep.',
      [
        'hobbits',
        'Merry and Pippin come up the garden path, grave for once. PIPPIN: We hear the Company is chosen, and we are not in it.',
      ],
      'PIPPIN: You may lock us up or send us home, but we shall follow. Will you leave us in a valley while Frodo goes into the Shadow?',
      'MERRY: We are friends of Frodo’s and will go with him, whatever the road. GANDALF: I would trust to their friendship here, before great wisdom. Let them come, Elrond.',
      'ELROND: Then so be it. Nine shall be the Company, against the Nine Riders. Its members shall be Frodo’s companions.',
      [
        'snow',
        'The year turns. Snow lies on the high peaks, and the valley is silver and still. Bilbo has asked to see Frodo in his room before they go.',
      ],
    ]),
  ],
  rv_gifts: [
    'Bilbo’s room',
    pagesOf('rv_gifts', [
      [
        'room',
        'Bilbo’s room is warm with a small fire and the smell of old paper. He sits among his notes, older than before.',
      ],
      'BILBO: I am too old for the road. I would have come, you know. But someone must finish my book, and I fear it will be you.',
      [
        'sting',
        'BILBO: I kept the pieces of your sword for the smiths, and clean forgot to ask them. So I thought: Sting! With hardly a push he drives it deep into a wooden beam.',
      ],
      [
        'mail',
        'BILBO: And this, from the Dwarves’ hoard, which Thorin gave me: a small coat of close silver rings, as light as linen. Wear it under your clothes.',
      ],
      'Frodo tries to refuse. BILBO: Take them, my boy. I should like to think they went with you. Let no one see it.',
      'Frodo puts on the mail beneath his shirt. It is light as linen, cold as ice, and does not weigh at all.',
      [
        'snow',
        'They sit awhile by the fire, saying little. Outside, the first snow of the year comes down over Rivendell.',
      ],
    ]),
  ],
  rv_company: [
    'The Company of the Ring',
    pagesOf('rv_company', [
      [
        'gather',
        'On the twenty-fifth of December the Company gathers at the southern gate of Rivendell as the day dies.',
      ],
      [
        'names',
        'ELROND: Those who go are nine: Frodo and Sam; Merry and Pippin; Gandalf; Aragorn; Legolas, Gimli and Boromir. The Nine Walkers, against the Nine Riders.',
      ],
      'ELROND: Frodo, you alone bear the Ring. Do not cast it away, nor give it to the Enemy, nor let any touch it, save in direst need.',
      'ELROND: No oath binds you to go further than you will. Do not trust yourselves too far on the road.',
      'GIMLI: Faithless is he that says farewell when the road darkens. ELROND: It may be. Yet a promise made in daylight can weigh too much after dark.',
      [
        'sword',
        'At Aragorn’s side hangs the Sword that was Broken, forged anew. ARAGORN: Anduril, Flame of the West. It will be needed.',
      ],
      'SAM, going over his pack: Pans, salt, pipe-weed... and no rope! I told myself about that rope, only last night. We shall want it, sure as sure, and it’s too late now.',
      [
        'horn',
        'Boromir sets his horn to his lips, and every cliff gives back the blast. Bilbo stands by in his cloak, his teeth chattering. BILBO: Remember it all, and tell me when you get back!',
      ],
      [
        'depart',
        'The Company sets out into the dusk, a long way south. Behind them the lamps of Rivendell burn, and the sound of the river fades.',
      ],
      [
        'end',
        'CHAPTER SIX COMPLETE\nThe Company of nine stands at the gate of Rivendell. The road south lies ahead.',
      ],
    ]),
  ],
};

/** @type {Record<string, import('./types.js').Dialogue>} */
export const RIVENDELL_DIALOGUES = {};
for (const b of RIVENDELL_BEATS) {
  const [name, lines] = scenes[b.key];
  const next = RIVENDELL_BEATS[RIVENDELL_BEATS.indexOf(b) + 1];
  RIVENDELL_DIALOGUES[b.key] = {
    name,
    stages: [
      {
        when: (f) => isRvBeat(f, b.key),
        lines,
        set: b.flag,
        objective: next?.objective ?? DONE,
        ...(b.key === 'rv_gifts' ? { give: ['sting', 'mithril_coat'] } : {}),
      },
      {
        lines: [
          'There is no more to do here now.\nRecall your objective to find\nthe next step of the journey.',
        ],
      },
    ],
  };
}

/** A guest's talk changes with the story. First matching stage wins. */
const guest = (name, ...stages) => ({
  name,
  stages: stages.map(([when, text]) => ({
    ...(when ? { when } : {}),
    lines: pages(...[].concat(text)),
  })),
});
const done = (f) => f.chapter6Complete;
const chosen = (f) => f.ringBearerChosen;
const winter = (f) => f.weeksPassed;

Object.assign(RIVENDELL_DIALOGUES, {
  elrond: guest(
    'Elrond',
    [done, 'ELROND: Go now with my blessing. Whatever befalls, you will not walk unremembered.'],
    [
      winter,
      'ELROND: The road will not be easier for waiting. Choose the day when the wind is in the right quarter, and then do not delay.',
    ],
    [
      chosen,
      'ELROND: You have spoken, and I will not unsay it for you. Rest, and let us think who should go.',
    ],
    [councilNow, 'ELROND: Sit, Frodo. All will be heard before this day is out.'],
    [(f) => f.feastHeld, 'ELROND: The valley is yours as long as you stay. Do not hurry.'],
    [null, 'ELROND: You are welcome in this house. Eat, and let the rest wait.'],
  ),
  arwen: guest(
    'Arwen',
    [done, 'ARWEN: May the light of the stars go with you, Frodo.'],
    [chosen, 'ARWEN: My father has heard you, and he is troubled for you.'],
    [null, 'ARWEN: Be at rest here, Frodo. Rivendell is a house of healing.'],
  ),
  glorfindel: guest(
    'Glorfindel',
    [
      chosen,
      'GLORFINDEL: I would ride with you if it would serve. But in this, strength may be the wrong help.',
    ],
    [councilNow, 'GLORFINDEL: Sit by us, Frodo. You look better than you did on my horse.'],
    [
      null,
      'GLORFINDEL: Asfaloth is in the meadow, and well pleased with himself. He asks after his small rider.',
    ],
  ),
  gloin: guest(
    'Gloin',
    [
      done,
      'GLOIN: My son goes with you. I have asked him to keep his temper, though that is much to ask of a Dwarf.',
    ],
    [
      chosen,
      'GLOIN: So the Ring is the thing. Strange that a Baggins should be mixed in it twice.',
    ],
    [
      (f) => councilNow(f) && f.councilOpened,
      'GLOIN: I have said my piece. Now it is for the wiser heads.',
    ],
    [
      null,
      'GLOIN: Our halls are rich again, though our smiths cannot match their fathers yet. I am glad of the wine here.',
    ],
  ),
  gimli: guest(
    'Gimli',
    [done, 'GIMLI: Dwarves are slow to give their word, Master Frodo. But I have given mine.'],
    [chosen, 'GIMLI: If it comes to Moria, I will show you halls the Elves never dreamed of.'],
    [
      (f) => f.councilTales,
      'GIMLI: I am a Dwarf, and slow to trust the tongues of others. But I have heard enough to be afraid.',
    ],
    [null, 'GIMLI: Ask me nothing yet. The Council has not heard all the Dwarves have to say.'],
  ),
  legolas: guest(
    'Legolas',
    [done, 'LEGOLAS: The road is long. A good light step carries a heavy load.'],
    [
      chosen,
      'LEGOLAS: Gollum is gone from my father’s halls, and I must tell my people. But I will go with you, I think.',
    ],
    [null, 'LEGOLAS: I came to tell the Council something it did not wish to hear.'],
  ),
  boromir: guest(
    'Boromir',
    [
      done,
      'BOROMIR: My road home lies beside yours for many leagues, Frodo. I should like you to see the White Tower at the end of it.',
    ],
    [
      chosen,
      'BOROMIR: A hard counsel. I hold that Gondor can use any weapon it is offered. But I will not oppose the Council.',
    ],
    [null, 'BOROMIR: A hundred and ten days I came, the last on foot. I do not regret it.'],
  ),
  lindir: guest(
    'Lindir',
    [
      (f) => f.hallOfFire && !f.ringBearerChosen,
      'LINDIR: The song is ended, and the fire burns low. Rest while you may.',
    ],
    [
      chosen,
      'LINDIR: There is a song in every stone of this house. Sit by the fire and listen, if you will.',
    ],
    [null, 'LINDIR: A hall of song is best at evening. Sit by the fire, if you will.'],
  ),
  erestor: guest(
    'Erestor',
    [
      chosen,
      'ERESTOR: Hide it or unmake it: those were the two courses I named. Neither is within our power, and yet one must be done.',
    ],
    [null, 'ERESTOR: The Council will not be short, and I fear it will not be sweet.'],
  ),
  galdor: guest(
    'Galdor',
    [
      chosen,
      'GALDOR: I came from the Havens on Cirdan’s errand. I did not expect to leave with a heavier heart.',
    ],
    [null, 'GALDOR: The Sea is far, and the Shadow is near. I will say what must be said.'],
  ),
  bilboelder: guest(
    'Bilbo',
    // He is always after notes for his book, and he has seen how thick yours is.
    [
      (f, count) => done(f) && count('page') >= 56,
      'BILBO: Every name, and every inn! I could not have kept better notes myself. Bring me the end of it, my dear boy.',
    ],
    [done, 'BILBO: Off you go, then. Write it all down, and bring me the end of the tale.'],
    [
      (f) => f.giftsGiven,
      'BILBO: Wear it under your shirt and tell no one. A good coat is its own best secret.',
    ],
    [
      chosen,
      'BILBO: So it is to be you, my boy. I shall be here, getting on with the book. Come and see me before you go.',
    ],
    [
      (f, count) => f.hallOfFire && count('page') >= 44,
      'BILBO: You have been keeping notes! There are whole chapters here. I shall have to ask you about that fox.',
    ],
    [(f) => f.hallOfFire, 'BILBO: Ah, Frodo. I am dozing a good deal, I find. Come when you like.'],
    [(f) => f.feastHeld, 'BILBO: Songs are best at night, my boy. And Elves are best at songs.'],
    [
      null,
      'BILBO: Hullo, Frodo my lad! I am in the middle of a line. Come and sit by me until it scans.',
    ],
  ),
  gandalfrv: guest(
    'Gandalf',
    [done, 'GANDALF: Keep close, and keep your wits. I shall be near.'],
    [
      chosen,
      'GANDALF: A hard road lies ahead, but you will not walk it alone. Rest while you can.',
    ],
    [councilNow, 'GANDALF: Listen well, Frodo. There is more to this than any one tale can tell.'],
    [null, 'GANDALF: Eat, drink and be merry, Frodo. The road will come to us soon enough.'],
  ),
  dunadan: guest(
    'Aragorn',
    [
      done,
      'ARAGORN: I have a long road behind me and a longer one ahead. We shall walk it together.',
    ],
    [chosen, 'ARAGORN: Strider or Dunadan, I am the same man. Now we must see who walks with you.'],
    [councilNow, 'ARAGORN: Sit quietly, Frodo. You will know soon enough what is asked of you.'],
    [
      null,
      'ARAGORN: In Bree I was Strider, a ranger of the wild. Here the Elves call me the Dunadan, and I am at home.',
    ],
  ),
});

Object.assign(RIVENDELL_DIALOGUES, {
  rv_window: {
    name: 'The open window',
    lines: pages(
      'Through the open window comes the noise of water running somewhere below, and a smell of leaves and late blossom. It might be August.',
    ),
  },
  rv_book: {
    name: 'A heap of papers',
    lines: pages(
      'Papers lie in careful heaps, written in Bilbo’s neat hand: tales of the Shire, Elvish verses, and a half-finished account of his road.',
    ),
  },
  rv_pillars: {
    name: 'Carved pillars',
    lines: pages(
      'The pillars are carved with climbing leaves and stars. Firelight moves on them as if the carvings were alive.',
    ),
  },
  rv_hearth: {
    name: 'The great hearth',
    lines: pages(
      'The fire in the hall is never out, winter or summer. Few come here, except to sit and think or listen to a song.',
    ),
  },
  rv_bridge: {
    name: 'The narrow bridge',
    lines: pages(
      'A narrow bridge of stone crosses the river. Below it the water runs fast and clear over its stones.',
    ),
  },
  rv_falls: {
    name: 'The falls',
    lines: pages(
      'Far across the gorge a stream falls in a long white ribbon between dark firs. The sound is a constant murmur.',
    ),
  },
  rv_garden: {
    name: 'The garden beds',
    lines: pages(
      'Late flowers still hold their colour here, as if the cold had agreed to wait. A faint scent of herbs rises from the beds.',
    ),
  },
  rv_beech: {
    name: 'A golden beech',
    lines: pages(
      'A beech tree stands in full gold. Its leaves drift down onto the grass and are gone by morning.',
    ),
  },
  rv_roadsouth: {
    name: 'The road south',
    lines: pages(
      'Beyond the gate the road runs south into the dusk, under the Misty Mountains, toward lands the hobbits have only heard of.',
      'That part of the journey is not yet playable. The Company will set out in the next chapter.',
    ),
  },
});
