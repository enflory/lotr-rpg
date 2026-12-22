import { CHAPTER_DIALOGUES } from './chapterDialogues.js';
import { BREE_DIALOGUES } from './breeDialogues.js';
import { LONG_ROAD_DIALOGUES } from './longRoadDialogues.js';
import { RIVENDELL_DIALOGUES } from './rivendellDialogues.js';
import { HOBBITON_DIALOGUES } from './hobbitonDialogues.js';
import { SHADOW_DIALOGUES } from './shadowDialogues.js';

// NPC dialogues — drawn from or closely paraphrasing The Lord of the Rings.
//
// Each entry is either { name, lines } (always the same) or
// { name, stages: [...] } where the FIRST stage whose `when(flags, count)` is
// true (or that has no `when`) is shown. `count(itemKey)` reports how many
// of an item the player is carrying. A stage may carry effects that
// fire when its dialogue finishes:
//   set:       flag name (or array) to set
//   objective: new objective banner text
//   join:      character key that becomes the player's follower
//   give:      item key granted to the player
//   take:      item key removed from the player

/** @type {Record<string, import('./types.js').Dialogue>} */
export const DIALOGUES = {
  ...BREE_DIALOGUES,
  ...LONG_ROAD_DIALOGUES,
  ...RIVENDELL_DIALOGUES,
  ...CHAPTER_DIALOGUES,
  ...HOBBITON_DIALOGUES,
  ...SHADOW_DIALOGUES,
  crickhollow_ponies: {
    name: 'The Ponies',
    lines: [
      'Five ponies wait in the dew: four\nfor the riders, one for the baggage.\nMerry checks the straps once more.',
      'Frodo slept badly. He dreamed of the\nsound of the Sea, and of a tall white\ntower on a dark heath.',
    ],
  },
  house_threshold: {
    name: 'Beyond the Trees',
    lines: [
      'The forest ends like a clipped hedge.\nA chalk path climbs to lit windows.\nEnter the round door up the path.',
    ],
  },
  bilbo: {
    name: 'Bilbo',
    stages: [
      {
        when: (f) => !f.bilboFarewell,
        lines: [
          'My dear Bagginses and\nBoffins, Tooks and\nBrandybucks!',
          'Today I am eleventy-one! And it has\nnot been nearly long enough, in such\ngood company.',
          'Half of you I ought to know better, and\nthe other half I ought to like better!\nWork that out among yourselves.',
          'Frodo comes of age today as well. Put\nour years together and they make a\nhundred and forty-four: one Gross!',
          'Now for my announcement. You have seen\nthe last of me. I am off, and I am off\nthis very minute. Good-bye!',
        ],
        set: 'bilboFarewell',
        leads: true,
      },
      { lines: ['...'] },
    ],
  },

  gandalf: {
    name: 'Gandalf',
    stages: [
      {
        when: (f, count) => !f.prologueDone && count('firework_crate') >= 3,
        lines: ['Every squib and cracker\naccounted for! This will\nbe a night to remember.'],
      },
      {
        when: (f) => !f.prologueDone,
        lines: [
          'Ah, Frodo my boy! A fine\nnight for fireworks, and\nfiner ones you never saw.',
          'Keep an eye on your uncle\nat his speech. I fancy he\nhas a surprise in store.',
          'But see here -- three of\nmy crates went astray in\nthe field. Fetch them, eh?',
        ],
        set: 'cratesAsked',
      },
      {
        // What he has to say is not for a doorstep. The Ring, the fire and the
        // farewell are one scene by the hearth: see shadowDialogues.js.
        when: (f) => !f.metGandalf,
        lines: [
          'Gandalf looks long at Frodo under his\nbristling brows. GANDALF: Seventeen\nyears, and you have not aged a day.',
          'I have been a long time away, and I\nhave learned a great deal. Too much\nto speak of on a doorstep.',
          'Is there a fire in the parlour? Good.\nCome in, Frodo, and shut the door.',
        ],
        set: 'gandalfInside',
        objective: 'Hear what Gandalf has learned',
      },
      {
        // Older v1 checkpoints have heard the Ring revelation, but predate
        // the departure flags. Keep their objective and finish the farewell.
        when: (f) => f.metGandalf && !f.gandalfLeft && !f.gandalfGone,
        lines: [
          'Leave the name of Baggins behind you.\nMr. Underhill will do for the road.\nAnd in the end, make for Rivendell.',
          'Do not use the Ring, and do not go\nalone. I am going south for news, and\nI mean to be back to see you off.',
        ],
        set: 'gandalfLeft',
      },
      { lines: ['...'] },
    ],
  },

  sam: {
    name: 'Samwise',
    stages: [
      {
        when: (f) => !f.metGandalf,
        lines: [
          'Morning, Mr. Frodo! Only trimming the\ngrass under the window, and minding\nmy own business.',
          'They do say there are Elves going west\nthrough the woods, sir. I would give\na good deal to see one.',
        ],
      },
      {
        when: (f) => !f.samJoined,
        lines: [
          "Don't mind me, Mr. Frodo. I've had my\nshout and I've had my cry, and now\nI'm right as rain.",
          "Me, sir, go with you, and see Elves!\nAnd if I don't hold my tongue, Mr.\nGandalf says he'll make me a toad.",
          "I'll see to the packs, then. Rope, now.\nI must not go and forget the rope.\nLead on, sir!",
        ],
        set: 'samJoined',
        join: 'sam',
        objective: 'Take the Stock road, east of Hobbiton',
      },
      {
        lines: ['Ready when you are,\nMr. Frodo. The Stock road\nis east, past the inn turn.'],
      },
    ],
  },

  gaffer: {
    name: 'The Gaffer',
    stages: [
      {
        when: (f) => !f.prologueDone,
        lines: [
          "There's nobody in the Shire like Mr.\nBilbo. A proper gentlehobbit, and he\nnever counts the barrels.",
          'A present for every guest, and half\nthe Shire a guest! Now that is what\nI call a birthday.',
        ],
      },
      {
        when: (f) => f.halfPintTaken && !f.halfPintDelivered,
        lines: [
          "Ah! So the Dragon's not forgotten an\nold hobbit with bad knees. Much\nobliged to you, Mr. Frodo.",
          "A drop of the Dragon's\nbest. That'll see the\ngarden dug, that will.",
        ],
        set: 'halfPintDelivered',
        take: 'ale_mug',
      },
      {
        // The stranger who came to Number Three asking after Baggins. In the
        // book the Gaffer tells this to Gandalf; here he tells it to Frodo,
        // if Frodo ever walks back up the Row after the Woody End.
        when: (f) => f.escapedRider,
        lines: [
          'Queer doings on the Row\nwhile you were off east,\nMr. Frodo.',
          'A black sort of fellow\ncame asking after Baggins.\nOn a black horse.',
          "I told him you'd gone, and\nwhere. I'm sorry for it now,\nthe way he hissed at me.",
        ],
      },
      {
        when: (f) => !f.samJoined,
        lines: [
          'Elves and Dragons, my Sam talks of! You\nstick to cabbages and potatoes, I tell\nhim. They never hurt anybody.',
          'Mr. Bilbo taught him to read, you know.\nKindly meant, I am sure. But it has\nput notions into the lad.',
        ],
      },
      {
        lines: [
          "So you're taking my Sam\noff on some mad errand,\nMr. Frodo?",
          'Well... look after him.\nAnd see he looks after\nyou, more like.',
        ],
      },
    ],
  },

  lobelia: {
    name: 'Lobelia',
    stages: [
      {
        when: (f) => f.foundSpoons && !f.gaveSpoons,
        lines: [
          'Spoons! And labelled for me,\nif you please. Oh, I see his\njoke. I see it perfectly well.',
          "I'll have them all the same.\nDon't dawdle, Frodo Baggins.",
        ],
        set: 'gaveSpoons',
        take: 'silver_spoons',
      },
      {
        lines: [
          'Frodo Baggins! I suppose\nyou think you own\nBag End now?',
          "Bilbo should never have\nleft it to you. It's\na Sackville-Baggins home!",
          'I shall be watching you,\nFrodo Baggins. Mark my\nwords!',
        ],
      },
    ],
  },

  rosie: {
    name: 'Rosie Cotton',
    stages: [
      {
        when: (f) => !f.prologueDone,
        lines: [
          "Isn't it grand? Songs and\ndancing and fireworks\nover the Party Tree!",
          'A hundred and eleven years\nold, and still the best\nparties in the Shire.',
        ],
      },
      {
        when: (f) => !f.samJoined,
        lines: [
          "Good morning, Mr. Frodo! Dad's in the\nyard, and my brothers are anywhere\nthere isn't work.",
          'If you should see Sam Gamgee, tell him\nour lane is no longer than it ever\nwas. He used to know the way.',
        ],
      },
      {
        lines: [
          'Off somewhere, are you?\nWith Sam Gamgee too, I\nhear. Well I never.',
          'You bring him back safe,\nMr. Frodo. Mind you do.',
        ],
      },
    ],
  },

  // Rose is Farmer Cotton's daughter and lives at the farm; the ale is the
  // landlord's business.
  landlord: {
    name: 'The Landlord',
    stages: [
      {
        when: (f) => f.prologueDone && !f.halfPintTaken,
        lines: [
          "Good morning, Mr. Baggins! What'll it\nbe? The ale is fresh from the cask.",
          'You might do me a kindness, sir. The\nGaffer has not been in since his knees\nwent. Would you take him a half-pint?',
        ],
        set: 'halfPintTaken',
        give: 'ale_mug',
      },
      {
        lines: [
          'Ted Sandyman says there is nothing in\nall this talk of queer folk on the\nroads. He says it very loudly.',
        ],
      },
    ],
  },

  ted: {
    name: 'Ted Sandyman',
    stages: [
      {
        when: (f) => !f.prologueDone,
        lines: [
          "Mad Baggins and his\nfireworks! Still, I'll not\nsay no to free ale.",
          'A hundred and eleven?\nUnnatural, if you ask me.',
        ],
      },
      {
        lines: [
          'Queer things you do hear\nthese days, to be sure.',
          "Tree-men, giants beyond\nthe North Moors? That's Sam\nGamgee's cousin Hal for you.",
          'Dragons? I can show you one in Bywater.\nHe is Green, and he hangs over the inn\ndoor. Ha ha!',
        ],
      },
    ],
  },

  sandyman: {
    name: 'Sandyman the Miller',
    stages: [
      {
        when: (f) => !f.prologueDone,
        lines: [
          'All this party crowd\nwanting flour for seed-cakes\nand honey-cakes besides!',
          "I'll be grinding till\nmidnight, mark my words.",
        ],
      },
      {
        lines: [
          'Queer folk you and your\nuncle draw to Hobbiton,\nMr. Baggins.',
          "Walking trees now, is it?\nSounds like young Gamgee's\ncousin Hal to me.",
        ],
      },
    ],
  },

  noakes: {
    name: 'Old Noakes',
    stages: [
      {
        when: (f) => !f.prologueDone,
        lines: [
          'They do say the Hill is full of\ntunnels, and the tunnels are full of\ngold. I only say what I hear.',
        ],
      },
      {
        lines: [
          'More than half a Brandybuck,\nthat Frodo. Why any Baggins\nwould go to Buckland to wed!',
          'And over the River, mind you, with that\nOld Forest at the garden gate. I have\nheard things. I would not sleep.',
        ],
      },
    ],
  },

  twofoot: {
    name: 'Daddy Twofoot',
    stages: [
      {
        when: (f) => !f.prologueDone,
        lines: [
          'I live next door to Gaffer Gamgee, so I\nhear all there is to hear about Bag\nEnd, and a bit over.',
          'The Gaffer and I have been\nsaying it for years:\nstrange doings at Bag End.',
        ],
      },
      {
        lines: ['Walking trees, giants beyond\nthe North Moors -- queer\nfolk, this Baggins lot.'],
      },
    ],
  },

  gildor: {
    name: 'Gildor',
    stages: [
      {
        when: (f) => !f.metGildor,
        lines: [
          'Frodo greets them in the Elvish tongue,\nas Bilbo taught him, and they laugh for\njoy. GILDOR: Here is an Elf-friend!',
          'I am Gildor Inglorion, of the House of\nFinrod. Our folk are leaving Middle-\nearth, and we too are bound for the Sea.',
          'FRODO: What are the Black Riders?\nGILDOR: Has Gandalf not told you? Then\nit is not for me to say more.',
          'Say only that they serve the Enemy.\nFlee them! Speak no word to them, and\ndo not think the Shire will hide you.',
          'FRODO: They say in the Shire that if you\nask an Elf, he will tell you both no\nand yes! And Gildor laughs aloud.',
          'GILDOR: Then here is plain counsel. Go\nat once, and do not go alone. Take\nfriends whom you can trust.',
          'I will send word ahead, Frodo, among all\nour people who are on the road. There\nare some with the strength to help you.',
        ],
        set: 'metGildor',
        objective: 'Make for Bucklebury Ferry, through the Marish',
      },
      {
        lines: [
          'The stars will be out soon.\nGo east, and take our good\nwishes with you.',
          "SAM: I've been talking to them, sir.\nThey told me I wasn't to leave you. As\nif I'd ever had a thought of it!",
        ],
      },
    ],
  },

  elf_a: {
    name: "Elf of Gildor's Company",
    lines: [
      'Most of our people have\nsailed already. We walk these\nwoods a little, then follow.',
      'West, ever west, our hearts\ncall us -- to the Havens,\nand the Sea beyond.',
    ],
  },

  elf_b: {
    name: "Elf of Gildor's Company",
    lines: [
      'They sing to a Lady beyond the Sea, who\nkindled the stars for the Elves before\nthere was a Sun.',
      'Elbereth, they call her. The hobbits\nlisten, and forget how tired they are.',
    ],
  },

  elf_c: {
    name: "Elf of Gildor's Company",
    lines: [
      'Eat, and be merry! Even the\nwandering Companies of the\nEldar keep a good table.',
      'You walk in luck tonight,\nMaster Baggins. Few mortals\nsup with the Fair Folk.',
    ],
  },

  elf_feast: {
    name: 'The Feast',
    stages: [
      {
        when: (f) => f.metGildor && !f.tookProvisions,
        lines: [
          'Bread better than any fair white loaf,\nfruit sweeter than a tended garden\ngives, and a cup that smells of summer.',
          "Gildor's folk have set\naside a share for your\nroad tomorrow.",
        ],
        set: 'tookProvisions',
        give: 'elven_provisions',
      },
      { lines: ['A hall of living trees,\nand a table set\nunder the stars.'] },
    ],
  },

  sign_greendragon: {
    name: 'Sign',
    lines: ['THE GREEN DRAGON INN\n~ Fine Ales & Good Company ~'],
  },

  examine_casks: {
    name: 'Ale Casks',
    lines: ['Rows of casks from the\nCotton farm. The Dragon\nnever runs dry.'],
  },

  examine_shelf_gd: {
    name: 'Shelf',
    lines: ['Pewter tankards, and a\ndusty fiddle nobody has\nplayed since last Yule.'],
  },

  sign_bagend: {
    name: 'Sign',
    lines: ['BAG END\n~ No Admittance\n  Except on Party Business ~'],
  },

  examine_desk: {
    name: "Bilbo's Desk",
    stages: [
      {
        // A nudge toward Lobelia's spoons, until they turn up
        when: (f) => !f.foundSpoons,
        lines: [
          "Bilbo's old desk. He took his\nbook with him when he went.\nOnly the ink-stains stayed.",
          "And a list of parting gifts, in his\nhand: 'Lobelia: case of silver spoons.\nIn the bookcase, by the window.'",
        ],
      },
      {
        lines: [
          "Bilbo's old desk. He took his\nbook with him when he went.\nOnly the ink-stains stayed.",
        ],
      },
    ],
  },

  examine_books: {
    name: 'Bookshelf',
    lines: [
      'Maps of distant lands,\nannotated in a thin,\nspidery hand.',
      'One shows the Lonely Mountain, with a\nDragon drawn in red above it. Hobbits\nof good sense do not own such maps.',
    ],
  },

  examine_fireplace: {
    name: 'Hearth',
    stages: [
      {
        when: (f) => !f.metGandalf,
        lines: ['A bright fire, though it is\nApril. Hobbits see no sense\nin being cold indoors.'],
      },
      {
        lines: ['This is where the letters\nof fire were revealed.\nThe grate is cold now.'],
      },
    ],
  },

  examine_bookcase: {
    name: 'Bookcase',
    stages: [
      {
        when: (f) => !f.foundSpoons,
        lines: [
          'Tucked behind a row of\nold books: a case of\nsilver spoons.',
          "The label reads: 'For\nLOBELIA, as a PRESENT.'\nBilbo's little joke.",
          'He always did believe she had helped\nherself to a good many of his spoons\nalready.',
        ],
        set: 'foundSpoons',
        give: 'silver_spoons',
      },
      { lines: ['Old books, older dust.\nNothing else tucked\nbehind them.'] },
    ],
  },

  sign_bywater: {
    name: 'Sign',
    lines: ['BYWATER\nHobbiton 1 mile north'],
  },

  sign_mill: {
    name: 'Sign',
    lines: ["SANDYMAN'S MILL\n~ Hobbiton ~"],
  },

  sign_ivybush: {
    name: 'Sign',
    lines: ['THE IVY BUSH\n~ on the Bywater Road ~'],
  },

  door_locked: {
    name: 'Door',
    lines: ['The round door is shut\nfast. Nobody seems to\nbe at home.'],
  },

  sign_ferry: {
    name: 'Sign',
    lines: ['BUCKLEBURY FERRY\n~ across the Brandywine ~'],
  },

  sign_buckland: {
    name: 'Sign',
    lines: [
      'BUCKLAND\n~ Crickhollow lies north ~',
      'Hobbits of the four Farthings think\nBucklanders a little odd. The\nBucklanders return the compliment.',
    ],
  },

  examine_waggon: {
    name: "Maggot's Waggon",
    lines: ['Piled with baskets and\nsacking, packed for the\nFerry road.'],
  },
  examine_well: {
    name: 'The Well',
    lines: ['Cold, clear water. A tin\ncup hangs from the\nwindlass on a chain.'],
  },
  examine_barn: {
    name: 'The Barn',
    lines: ['Hay, harness, and the good\nsmell of earth. Something\nrustles in the loft.'],
  },
  sign_stock: {
    name: 'Signpost',
    lines: [
      'STOCK  1/2 mile\n~ mind the dikes on\n  the causeway ~',
      'PIPPIN: A half-mile from the Golden\nPerch, and we are not to stop! The\nbest beer in the Eastfarthing!',
    ],
  },
  examine_brandyhall: {
    name: 'The Far Shore',
    lines: ['Across the water, lights\nglimmer on the hill:\nBrandy Hall, in Buckland.'],
  },

  maggot: {
    name: 'Farmer Maggot',
    stages: [
      {
        when: (f) => !f.maggotRide,
        lines: [
          "You again! Off my land, or\nI'll set my dogs on--\n...wait. Mr. Frodo BAGGINS?",
          "It's years since you were\nround here after my\nmushrooms, you young rascal.",
          'Now listen. A queer black\nrider came by this very\nday, asking after BAGGINS.',
          'He hissed at me, and said he would come\nback with gold if I sent him word. I\ntold him to be off my land.',
          'My dogs Grip, Fang and Wolf\nran home yelping. I never\nsaw them do that before.',
          'That comes of living up in Hobbiton, Mr.\nFrodo. Strange folk and strange doings.\nYou were better off among your own.',
          "You shouldn't be walking\nthe lanes at night. Climb\nin my waggon.",
          "I'll run you to the Ferry\nmyself. And here --\nmushrooms, from the missus!",
        ],
        set: ['maggotRide', 'mushrooms'],
        objective: 'Ride with Farmer Maggot to the Ferry',
      },
      { lines: ['Up you get, Mr. Baggins.\nThe Ferry waits for no one.'] },
    ],
  },

  mrsmaggot: {
    name: 'Mrs. Maggot',
    stages: [
      {
        when: (f) => !f.dogsAsked,
        lines: [
          "Welcome, dears! Any friend\nof Maggot's is welcome\nhere at Bamfurlong.",
          'Only -- our dogs! Grip,\nFang and Wolf bolted when\nthat black rider came.',
          'Still out hiding in the\nmarsh, poor things. Send\nthem home if you find them?',
        ],
        set: 'dogsAsked',
        aside: true, // an errand, whatever the banner says: the story is Maggot's
        objective: 'Find Grip, Fang and Wolf in the marsh',
      },
      {
        when: (f) => f.dogGrip && f.dogFang && f.dogWolf && !f.gotBasket,
        lines: [
          "All three home and fed!\nYou have a farmer's way\nwith beasts, Mr. Baggins.",
          'Take this -- mushrooms,\npacked proper, from our\nown beds. Bless you.',
        ],
        set: 'gotBasket',
        give: 'maggot_basket',
      },
      { lines: ['Mind the dikes on the\ncauseway, dears.'] },
    ],
  },

  maggot_scold: {
    name: 'Farmer Maggot',
    stages: [
      {
        when: (f) => !f.rodeWaggon,
        lines: [
          '"OI! Out of my crop, you\nyoung rascal, or I\'ll set\nthe dogs on you!"',
          'Some things about the\nMarish never change.',
        ],
      },
      { lines: ['You pick a fine fat one.\nThe farmer would only\nlaugh at you now.'] },
    ],
  },

  grip: {
    name: 'Grip',
    stages: [
      {
        lines: [
          '*A low growl -- then a\nwhine. He knows you for\na friend of the farm.*',
          '*Grip turns and streaks\noff home across the\nfields.*',
        ],
        set: 'dogGrip',
      },
    ],
  },

  fang: {
    name: 'Fang',
    stages: [
      {
        lines: [
          '*Fang backs away, hackles\nup -- then catches your\nscent and relaxes.*',
          '*He barks once and lopes\noff toward Bamfurlong.*',
        ],
        set: 'dogFang',
      },
    ],
  },

  wolf: {
    name: 'Wolf',
    stages: [
      {
        lines: [
          '*Wolf crouches low in the\nreeds, trembling -- then\nyour voice steadies him.*',
          '*Tail up now, he trots\noff for home at a run.*',
        ],
        set: 'dogWolf',
      },
    ],
  },

  merry: {
    name: 'Merry',
    stages: [
      {
        when: (f) => !f.merryMet,
        lines: [
          'There you are at last! I came over from\nBuckland to look for you. I was half\nafraid you were lost in the fog.',
          'The raft is ready. Step aboard, all of\nyou, and I will do the poling.',
          "Best be quick about it.\nThere's a fog coming off\nthe River tonight.",
        ],
        set: 'merryMet',
        objective: 'Board the ferry raft',
      },
      {
        when: (f, count) =>
          f.crossedFerry &&
          f.gaveSpoons &&
          f.halfPintDelivered &&
          f.gotBasket &&
          count('mathom') >= 6 &&
          count('mushroom') >= 12,
        lines: [
          'Spoons for Lobelia, ale for\nthe Gaffer, and every dog\nat Bamfurlong fed?',
          "You've seen more of the\nShire in a week than most\nhobbits see in a lifetime.",
          'Whatever road we take from\nhere -- I could ask for no\nbetter company.',
        ],
      },
      {
        when: (f) => f.crossedFerry,
        lines: [
          'PIPPIN: What in the Shire was that? SAM:\nIt looked like a bundle left behind,\nand then it got up and sniffed.',
          'MERRY: No horse can cross here. They\nmust go round by the Bridge, and that\nis a long way north. Come along!',
          'Crickhollow lies a few\nmiles on yet. Follow the\npath east from the landing.',
        ],
      },
      { lines: ['Step aboard! Buckland is\njust across the water.'] },
    ],
  },

  walking_song: {
    name: 'Frodo',
    lines: [
      "Frodo murmurs an old verse of Bilbo's,\nabout a Road that starts at one's own\ndoor and never comes to an end.",
      'PIPPIN: Is that one of Bilbo’s, or one\nof yours? FRODO: I could not tell you.\nIt was simply there when I spoke.',
      "By Bilbo's reckoning all roads were one,\nand you stepped into it when you left\nyour gate, like stepping into a stream.",
    ],
  },

  fox_sleep: {
    name: 'The Fir Hollow',
    lines: [
      'The four walls of the Shire feel far\noff. You lie down among the roots of a\nfir, and in a while all are asleep.',
    ],
  },

  fox_thought: {
    name: 'A Fox',
    stages: [
      {
        lines: [
          'A fox trotting by on his own affairs\nstops to sniff. Hobbits! Asleep in the\nopen! He had never heard the like.',
          'There was surely some odd story behind\nit, he thought; and so there was, but\nno one ever told it to him.',
        ],
        set: 'foxSeen',
      },
    ],
  },
};

/**
 * Resolve which stage of a dialogue applies for the current flags.
 * @param {string} key
 * @param {Record<string, boolean>} flags
 * @param {(item: string) => number} [count] item-count lookup, for item-aware predicates
 * @returns {({ name: string } & import('./types.js').DialogueStage) | null}
 */
export function resolveDialogue(key, flags, count = () => 0) {
  const dlg = DIALOGUES[key];
  if (!dlg) return null;
  if (dlg.lines) return { name: dlg.name, lines: dlg.lines };
  const stage = dlg.stages.find((s) => !s.when || s.when(flags, count));
  if (!stage) return null;
  return { name: dlg.name, ...stage };
}
