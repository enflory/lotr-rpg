// "The Shadow of the Past" (Book I, chapter 2): the talk by the parlour fire on
// which the whole story turns. Original paraphrase; the Ring-verse is described
// and never recited. Items are [id, text] so shadowEvent.js can hang its
// choreography on a page by name. Pages are at most three lines of forty.

/** @type {[string, string][]} */
const PAGES = [
  [
    'shutters',
    'Gandalf closes the shutters and draws\nthe curtains. In the garden, Sam’s\nshears go on clacking at the grass.',
  ],
  [
    'ask',
    'GANDALF: Give me the ring a moment.\nIt feels suddenly heavy in Frodo’s\nhand, as if it did not want to go.',
  ],
  [
    'throw',
    'Gandalf throws it into the heart of the\nfire! Frodo cries out and gropes for\nthe tongs. GANDALF: Wait!',
  ],
  [
    'cool',
    'He takes it out and drops it in Frodo’s\npalm. It is quite cool. GANDALF: Hold\nit up. Now look closely.',
  ],
  [
    'letters',
    'Fine lines of fire run round the band,\ninside and out: a flowing script, clear\nand far off, as from a great depth.',
  ],
  [
    'read',
    'The letters are Elvish, but the tongue\nis Mordor’s, and Gandalf will not speak\nit here. He says: this is the One Ring.',
  ],
  [
    'sauron',
    'GANDALF: It is the Master-ring, that\nthe Dark Lord lost long ages ago. He\nwants it back. He must not have it.',
  ],
  [
    'time',
    'FRODO: I wish it had not come in my\ntime! GANDALF: So does everyone who\nsees such days. No one is asked.',
  ],
  [
    'pity',
    'FRODO: If only Bilbo had killed that\nGollum! GANDALF: It was pity that\nstayed his hand. Do not regret it.',
  ],
  [
    'ends',
    'No one is wise enough to see how it\nwill all come out. I think Gollum may\nmatter before the end, for good or bad.',
  ],
  [
    'offer',
    'FRODO: But you are strong, and you know\nwhat it is. Would you not keep it\nyourself? He holds it out to the wizard.',
  ],
  [
    'tempt',
    'Gandalf springs to his feet. GANDALF: Do\nnot tempt me! I should begin with pity,\nand end as a Dark Lord myself.',
  ],
  [
    'go',
    'FRODO: Then it cannot stay here, and no\nmore can I. If my going keeps the Shire\nsafe, I will go. GANDALF: My dear Frodo!',
  ],
  [
    'marvel',
    'A month is enough to learn the habits\nof hobbits. I have had a good many\nyears, and still they astonish me.',
  ],
  [
    'listen',
    'He stops. The shears have been silent\nfor some time. He steps softly to the\nwindow and puts out a long arm.',
  ],
  [
    'ear',
    'Up comes Sam Gamgee by the ear! SAM:\nEaves, sir? There are no eaves at Bag\nEnd! I was trimming the grass.',
  ],
  [
    'toad',
    'SAM: Only bits, sir! An enemy, and a\nfiery mountain, and Elves! Don’t let\nhim change me into something, Mr. Frodo!',
  ],
  [
    'better',
    'GANDALF: I can do worse than that, Sam.\nYou know too much to stay behind. When\nhe goes, you go. SAM: Me? To see Elves?',
  ],
  [
    'runs',
    'Sam gives a shout, bursts into tears,\nand runs out to the garden to do both\nwhere nobody can see him.',
  ],
  [
    'name',
    'GANDALF: Leave the name of Baggins\nbehind you. Mr. Underhill will do. Go\nquietly, and make for Rivendell.',
  ],
  [
    'farewell',
    'I am going south for news, and I mean\nto be back in time to see you off. Do\nnot use the Ring. Look out for me!',
  ],
];

/** Page index by name: SHADOW.letters */
export const SHADOW = Object.fromEntries(PAGES.map(([id], i) => [id, i]));

/** @type {Record<string, import('./types.js').Dialogue>} */
export const SHADOW_DIALOGUES = {
  shadow_past: {
    name: 'The Shadow of the Past',
    stages: [
      {
        when: (f) => !f.metGandalf,
        lines: PAGES.map(([, text]) => text),
        set: ['metGandalf', 'gandalfLeft'],
        objective: 'Find Sam in his garden',
      },
      { lines: ['The fire has burned down.\nThere is nothing more to\nhear, and much to do.'] },
    ],
  },
};
