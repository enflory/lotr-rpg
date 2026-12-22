# Changelog

Versions track chapter milestones: `0.<chapter>.x` while a chapter is in
progress, `1.0.0` when all ten chapters of _Fellowship_ are playable.

## 0.6.1 — 2026-12-21

"The Red Book": one pass over all six playable chapters, for the reader who
knows the books. No new chapter and no change to the save format (v1).

### The world

- Every wild zone from Crickhollow to Rivendell is shaded as country, with its
  own trees, water, rock and light, where it used to be plain tiles; Bree is
  built of stone below and timber above; the inns, Bag End, Tom's house and
  Rivendell are furnished
- Landmarks have their own shape: Weathertop's broken ring, the stone trolls,
  the Last Bridge, the Ford and its flood
- The flood keeps to its banks and breaks over them; Gandalf's white horses come
  down it rank on rank, and the Riders on the bank are carried in with the rest
- A painted title screen: dusk over the Shire, with everyone who has joined so
  far walking the Road

### The book

- "The Shadow of the Past" is played by the parlour fire at Bag End, with the
  Ring in the flames and the letters on it
- The Red Book (**B**): a map that is inked in as far as Frodo has walked, 64
  pages written by looking and listening, and the things he carries
- 49 portraits, drawn from the book's descriptions, beside the dialogue
- Chapter cards with Tolkien's titles and dates
- Corrections and additions in every chapter; each decision is in `docs/lore/`,
  including a new note for chapter one

### The playing of it

- Gold marks where the story goes on; a small pale mark means something new to
  hear or look at, and goes out once it has been heard
- **Q** also points an arrow at the next step, across zones if need be
- **SHIFT**, or a thumb pushed past the rim of the pad, hurries the party
- Every place has its own background sound, and footsteps change with the ground
- Nobody can outrun the Black Rider, and **Q** does not point back at him

### Fixed

- Three effects of chapter six were made with an invisible fill and never seen:
  the rising of the Ford, the shadow that falls between Frodo and Bilbo, and the
  hush before Frodo speaks at the Council
- About sixty lines that sat too close to the published text are now paraphrase

### Infrastructure

- `e2e/redBook.spec.js` in a twelfth CI shard; new unit suites for the book, the
  cues, the ambience, the interiors and the fireside scene

## 0.6.0 — 2026-10-04

Chapter 6, "Rivendell": from Frodo's stand at the Ford to the Company of nine
at the southern gate.

### Game

- Three new zones (the valley with its bridge, gardens, east porch and gate;
  the room-wing; the hall with the Hall of Fire at its far end) and the Ford of
  Bruinen gains the flood
- Ten story beats in order (Fellowship Book I ch. 12 and Book II ch. 1–3): the
  flood, the waking, the feast, the Hall of Fire, the Council of Elrond in three
  parts, the turning of the year, Bilbo's gifts, the Company at the gate
- One player prompt at the Ford ("Draw your sword") and one at the Council
  ("Rise and speak"); the Ring on the stone is a transient prop and never a
  usable power
- Twelve new characters (Elrond, Arwen, Glóin, Gimli, Legolas, Boromir, Lindir,
  Erestor, Galdor, elder Bilbo, Gandalf and Aragorn as guests); every guest's
  talk changes with the story
- Eleven new tiles (carved pillar, inlaid floor, falls, balustrade, carved wall,
  great hearth, fir, steps, lamp, slate roof, long table), four original songs
  (rivendell, hallfire, council, parting), two story items (Sting, the mithril
  coat); dusk, dawn, noon and winter skies; falling leaf then snow
- No combat, no stamina, no timer, no dialogue choices; decisions are recorded in
  `docs/lore/rivendell-adaptation.md`
- Continue works from the end of chapter five and at every checkpoint in the
  chapter; save format unchanged (v1)

### Infrastructure

- `dialogue stage .give` accepts a list; the interior light bake knows the great
  hearth, lamps and long tables
- `e2e/phone.js` shares the thumb-pad helpers between chapters 5 and 6
- Route spec (two segments), staging spec and iPhone 13 portrait/landscape
  spec for the chapter; two new CI shards

## 0.5.0 — 2026-09-30

Chapter 5, "The Long Road": from the road out of Bree to the Ford of Bruinen.

### Game

- Four new zones: Midgewater Marshes, Weathertop (ruined ring, camp dell),
  the Trollshaws (three stone trolls, the Last Bridge) and the Ford of Bruinen
- Eleven story beats in order (Fellowship Book I, chapters 11–12): off the
  Road, a night of midges, the hill and Gandalf's mark, the tale of Tinuviel,
  the five Riders, the wound, athelas, the trolls, Glorfindel, the ride
- Staged Weathertop attack with two player prompts; the Ring is a transient
  tableau (pale Riders seen through it), never a usable power
- Glorfindel (new character) and Asfaloth (new mounted sprite sheet); Nine
  Riders chase Frodo across the Ford
- Six new tiles (ruin, rubble, leaf litter, autumn beech, ford shallows, fire
  pit) and four original songs (midgewater, weathertop, trollshaws, ford)
- No combat, no stamina, no timer; the wound is a cold tint that eases with
  athelas. Decisions are recorded in `docs/lore/long-road-adaptation.md`
- Continue works from the end of chapter four and at the camp, the start of
  the ride and the eastern bank; save format unchanged (v1)

### Infrastructure

- `storyFlow.js`: beat/lock/restore plumbing shared by Bree and the road
- Route spec (two segments), staging spec and iPhone 13 portrait/landscape
  spec for the chapter; two new CI shards

## 0.2.0 — 2026-07-10

Chapter 1 vertical slice, playable end to end, plus repo formalization.

### Game

- Zone system: Bag End (interior + exterior), Hobbiton, the Green Dragon
  interior, and the Woody End, connected by doors and walk-on exits
- Staged dialogue with story flags: Gandalf reveals the Ring, Sam joins
  as a follower, Gildor sends you to the Bucklebury Ferry
- The Black Rider set piece: hide in the fern brakes or be caught
- Procedural chiptune audio (three looping songs + SFX) and fully
  procedural pixel art (34 tiles, 8 characters, mounted Black Rider)
- Title screen with chapter card; objective banners (Q recalls, M mutes)

### Infrastructure

- Vitest suite (60 tests): dialogue staging, zone cross-reference
  integrity, tile registry contract, art helpers, rider state machine
- Playwright smoke tests driving the real game through QA hooks
- GitHub Actions CI: lint, format check, unit tests, build, e2e
- ESLint + Prettier (hand-aligned maps and pixel art exempted)

## 0.1.0

- First prototype: the Shire with 5 NPCs, dialogue, and procedural art
