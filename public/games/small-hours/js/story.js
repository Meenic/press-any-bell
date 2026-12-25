'use strict';
/* The sampler on the wall is stitched, live, by someone who has been watching. Pages are split by | */
const TEXT = {
  title: "CLICK HERE OR PRESS A KEY TO WAKE UP.",
  titleTouch: "TAP ANYWHERE TO WAKE UP.",
  wake: "UP AT LAST. IT IS THREE IN THE MORNING.|ARROWS TO WALK. SPACE TO HOP. E TO TOUCH THINGS.|THERE'S A CORD HANGING BY THE DESK. START THERE.|IT HAS BEEN THREE IN THE MORNING FOR SIX YEARS.|IF YOU'RE EVER STUCK, PRESS H. I'LL KNOW WHAT TO SAY.",
  stuck: "YOU'VE GONE QUIET. PRESS H AND I'LL STITCH YOU A HINT.",
  wakeTouch: "UP AT LAST. IT IS THREE IN THE MORNING.|THERE'S A CORD HANGING BY THE DESK. GO AND TOUCH IT.|IT HAS BEEN THREE IN THE MORNING FOR SIX YEARS.|IF YOU'RE EVER STUCK, TOUCH THE ? AND I'LL HELP.",
  resume: "STILL HERE, THEN. GOOD. SO AM I.",
  lampOn: "THERE. EVERYTHING YOU HAVE, IN ONE ROOM.|THE DOOR IS FAR LEFT, IF YOU'RE THAT SORT OF PERSON.",
  lampOff: "SOME THINGS ARE EASIER TO SEE IN THE DARK.",
  door: "LATCHED. FROM THE OUTSIDE.|AND WHERE IS THE OUTSIDE OF THIS DOOR, WOULD YOU SAY?",
  latch: "A TINY LATCH, ON THE OUTSIDE OF A TINY DOOR.|ICED SHUT. IT WANTS A LITTLE WARMTH.",
  candle: "ONE CANDLE. THE MATCHES RAN OUT YEARS AGO.",
  ember: "ONE EMBER LEFT. ENOUGH FOR A WICK. NOT FOR A ROOM.",
  litCandle: "HELD UP SMALL, IT'S A CANDLE. HELD UP CLOSE, IT'S A SUN.",
  thaw: "...DID YOU HEAR THE DOOR?",
  doorOpen: "COLD AIR. IT SMELLS OF DESK.",
  small1: "SO. THE WAY OUT GOES IN.|HELLO DOWN THERE. MIND THE EDGES.",
  small2: "THE CLOCK STOPPED AT THREE. YOU COULD GO AND ASK IT WHY.",
  smaller: "GO OUT BY THIS DOOR AT YOUR SIZE AND YOU'D BE DUST.",
  big1: "AND BACK. YOU'RE HOLDING THE HOUSE YOU LIVE IN, YOU KNOW.",
  clockStop: "STOPPED AT THREE. SOMETHING'S WEDGED UP IN THE WORKS.",
  jam: "A MATCHSTICK. SOMEONE STOPPED THIS CLOCK ON PURPOSE.|YOU'D BEST KEEP IT. THE ROOM IS COLD.",
  unwound: "FREE TO TURN, BUT RUN DOWN. IT WANTS ITS KEY.|PEOPLE HANG KEYS BEHIND THEM.",
  wound: "TICK. IT GOES WHERE YOU PUSH IT, AND NOWHERE ELSE.",
  matchSmall: "BRAVE. BUT A MATCH THAT SIZE WARMS NOBODY.|NOW, IF IT WERE THE SIZE OF A LOG...",
  matchBig: "A MATCH LIKE A FALLEN TREE. YOU KNOW WHERE THAT GOES.",
  fire: "OH, THAT'S LOVELY. I CAN FEEL MY LEGS. ALL OF THEM.|LOOK. EVEN THE PAINTED SEA IS THAWING.",
  warmHands: "WARM. LISTEN TO THE KETTLE. SOMEONE LIGHT COULD RIDE THAT.",
  boltFire: "THE FLAME BOLT IS LOOSE.|FOUR CORNERS. FOUR BOLTS. DID YOU THINK THAT WAS A FRAME?",
  bolted: "IT WON'T LIFT. AND THE WHOLE ROOM GROANED.|SOMETHING HOLDS IT AT ALL FOUR CORNERS.",
  tap: "YOU FEEL A TAP ON THE HEAD. IT WAS YOU.",
  wontFit: "THAT WON'T FIT IN THERE. IT BARELY FITS IN HERE.",
  handDrop: "GOOD GRIEF. WHOSE HAND WAS THAT?|OH. IT WAS WEARING YOUR JUMPER.",
  paintHigh: "OUT OF REACH, BY ABOUT ONE LARGE BISCUIT.",
  paintIce: "THE SEA IN IT HAS FROZEN SOLID. EVEN PAINT GETS COLD.",
  paintDrip: "IT'S DRIPPING. HANG OFF THE FRAME AND SEE.",
  pour: "NANA ALWAYS SAID THAT PICTURE WASN'T HUNG STRAIGHT.",
  full: "LOOK HOW MUCH CEILING YOU HAVE NOW. SWIM ABOUT.|THINGS ON HIGH SHELVES AREN'T, ANY MORE.",
  rug: "A DRAIN, UNDER THE RUG. WHO PUTS A DRAIN IN A BEDROOM?",
  boltedBelow: "THE DRAIN'S BOLTED. FROM UNDERNEATH.|THERE'S A HOLE IN THE FLOOR BY THE BED. FOR SOMEONE.",
  drainDry: "OPEN. DRY AS A BISCUIT DOWN THERE. FOR NOW.",
  drain: "THERE IT GOES. LISTEN TO THE WHEEL.",
  boltWater: "THE WATER BOLT IS LOOSE. MIND THE PUDDLES.",
  mouse: "HE'S IN THE WAY, AND HE'S LOOKING AT YOUR POCKETS.|THERE WAS A BISCUIT ON THE DESK.",
  mouseCrumb: "A CRUMB. HE'S TOO POLITE TO LAUGH.",
  mouseFed: "ONE BITE. EXACTLY ONE. LOVELY MANNERS.|HE'S GONE TO SEE ABOUT THE DRAIN.",
  parlourLock: "A DOOR AS TALL AS YOU ARE, LOCKED.|ITS KEY WOULD HAVE TO BE VERY SMALL INDEED.",
  parlour: "SO THAT'S WHERE THE THIMBLES WENT.",
  cave: "THE MICE REMEMBER. A HOUSE. A BIG HAND. THE STARS.",
  key: "A WINDING KEY. IT WAS BEHIND YOU ALL ALONG.",
  mirror: "YOU. AND THE WALL BEHIND YOU, THE ONE YOU NEVER LOOK AT.|SOMETHING IS HANGING ON IT.",
  mirror2: "YOU LOOK WELL. A BIT CREASED.",
  giantSeen: "THAT'S NOT A REFLECTION. THAT'S YOU, LOOKING IN.",
  glass: "IT FELL. HAVE YOU EVER TURNED ONE OF THOSE OVER?",
  glassFar: "TOO HIGH. NANA PUT IT THERE SO NO ONE WOULD TURN IT.",
  glassHeavy: "IT'S TALLER THAN YOU. SOMEONE BIGGER COULD NUDGE IT.",
  flip1: "UP IS DOWN. I DON'T MIND. I HAVE EIGHT LEGS.",
  flip2: "AND DOWN AGAIN. THANK YOU.",
  waterflip: "PUDDLES ON THE CEILING. IMAGINE THE LANDLORD.",
  hatchFar: "A HATCH. SOMETHING HEAVY RESTS ON THE OTHER SIDE.",
  hatch: "OPEN. AND NOTHING FALLS, BECAUSE UP IS DOWN.|FOR NOW.",
  boltAir: "BALLAST AWAY. THE FEATHER BOLT IS LOOSE.",
  trunk: "FLYING GOGGLES. AND A NOTE IN NANA'S HAND:|\"DROP THIS BEFORE YOU GO. YOU'LL WANT TO BE LIGHT.\"",
  trunk2: "THEY SUIT YOU.",
  frostGone: "THE WINDOW'S CLEAR. THERE'S A HOUSE ON THE FAR HILL.|NO LIGHT IN IT. THEY MUST THINK THE SAME OF US.",
  catSill: "BIRDS WON'T LAND WHILE HE WATCHES. HE LOVES THEM TOO MUCH.",
  birds: "SEVEN BIRDS. FIVE WIRES. STAMP, AND SEE WHO SINGS.",
  birdsDone: "THAT WAS HER TUNE. A E D, C D, G A. YOU'VE HEARD IT ALL NIGHT.",
  cat: "HE'LL BE PETTED. HE WON'T BE BOUGHT. NOT WITHOUT FISH.",
  catPet: "PRRRRRRRRRR.",
  catFish: "TURPENTINE AND SEA. HIS FAVOURITE. HE'S YOURS NOW.",
  catStranger: "CATS DON'T CARRY STRANGERS.",
  ride: "HOLD ON TO THE FUR. HE JUMPS LIKE A THOUGHT.",
  kitten: "HE FOLLOWED YOU OUT. OR IN. LOOK AT THE SIZE OF HIM.",
  catGlass: "OH NO. OH NO. HE'S A CAT. OF COURSE HE DID.",
  ghost: "DON'T BE AFRAID. IT'S THREE. SHE DANCES AT THREE.",
  ghostWait: "SHE STOPS HALFWAY. SHE ALWAYS STOPS HALFWAY.|JUMP THE REST OF IT FOR HER.",
  ghostNo: "NOT QUITE. THE BIRDS KNOW IT, BY DAYLIGHT.",
  dance: "SIX YEARS I'VE WAITED TO SEE HOW THAT ENDS.",
  boltTime: "SHE STOPPED THE CLOCK SO SHE'D NEVER HAVE TO SAY GOODNIGHT.|THE MOON BOLT IS LOOSE.",
  spider: "OH. HELLO. YOU'RE READING THIS FROM RATHER CLOSE.|YES, I STITCH IT. SOMEBODY HAD TO TALK TO YOU.|HERE. SPARE SILK. HOLD JUMP IN THE AIR AND DRIFT.",
  spider2: "STILL WARM? STILL EATING? GOOD. OFF YOU GO.",
  star: "THEY WERE IN THE WALLPAPER THE WHOLE TIME.",
  stars: "THE GOOSE. IT POINTS THE WAY WE USED TO GO.",
  bloom: "SIX YEARS OF NOTHING. THEN A BATH AND ONE MORNING.",
  plantDry: "NOT DEAD. ONLY THIRSTY. AND TIRED OF THE NIGHT.",
  plantWet: "THE POT'S HAD ITS DRINK. NOW IT WANTS A MORNING.",
  ceilsea: "THE SEA IS ON THE CEILING. I'LL STITCH THAT ONE TWICE.",
  bigfish: "THAT IS A WHALE'S WORTH OF FISH.",
  signal: "WAIT. LOOK. ON THE FAR HILL.|A LIGHT. THEY'RE ANSWERING.",
  bounce: "WHEE.",
  gauge: "NANA'S WEATHER GLASS. IT HAS ALWAYS READ ZERO.",
  gaugeUp: "THAT ISN'T A WEATHER GLASS, YOU KNOW. IT'S AN ALTIMETER.",
  photos: "NANA, IN HER ROOM. LOOK AT THE WINDOWS, THOUGH.|SEA. SAND. MOON. SAME ROOM.",
  bed: "SLEEP? THINGS FIND THEIR WAY HOME WHILE YOU DO.|PRESS E AGAIN TO DRIFT OFF.",
  slept: "MORNING. WELL. THREE. EVERYTHING'S BACK WHERE IT LIVES.",
  tooBig: "THAT'S A BUILDING, AT YOUR SIZE.",
  tooSmall: "TOO SMALL FOR YOUR FINGERS.",
  voidT: "THE ROOF SPACE. NOBODY'S BEEN UP HERE BUT ME AND THE COLD.",
  underT: "UNDER THE FLOOR. YOU THOUGHT THIS WAS THE EDGE OF THE PICTURE.",
  two: "TWO CORNERS LEFT. THE FLOOR FEELS... UNDECIDED.",
  three: "ONE CORNER. IF YOU HOP, I THINK WE BOUNCE.",
  free: "THAT'S ALL FOUR. NOTHING IS HOLDING THE HOUSE.|YOU NEVER WANTED TO LEAVE THE ROOM. FINE.|THE ROOM CAN LEAVE. PICK IT UP.",
  lift: "HOLD UP. DON'T LOOK DOWN. OR DO.",
  fly1: "WE'RE OFF THE HILL.|LEAN LEFT AND RIGHT. FOLLOW THE GEESE.", fly2: "THAT WAS THE WEATHER. WE'RE ABOVE IT NOW.", fly3: "SIX YEARS. LOOK AT THEM ALL.", fly4: "I CAN SEE WHERE SHE WAS GOING.",
  land: "GENTLY. GENTLY. SET US DOWN.",
  end1: "THE SEA. THE REAL ONE. SHE PAINTED IT SO WE'D KNOW IT.",
  end2: "YOU DIDN'T LEAVE THE ROOM. NOT ONE STEP.|THE EMPTY FRAME ISN'T EMPTY ANY MORE.",
  endS: "AND THERE THEY ARE. THE LIGHT FROM THE FAR HILL.|THEY PICKED THEIRS UP TOO.",
  free2: "STAY AS LONG AS YOU LIKE. LIFT AGAIN WHEN YOU DON'T.",
  all: "TWELVE SMALL THINGS, ALL FOUND. GO AND WAVE IN THE MIRROR.",
};
const PAGES = [
  "NANA'S JOURNAL: \"THE HOUSE IS FINISHED. ONE ROOM IS PLENTY, IF YOU KEEP FINDING IT.\"",
  "\"I MADE A MODEL OF THE ROOM, TO STEER BY. THE JOINERY WAS TOO GOOD. IT IS THE ROOM.\"",
  "\"WINTERED AT THE SEA, THEN THE DUNES. THE CHILD SLEEPS THROUGH EVERY LANDING.\"",
  "\"MY KNEES ARE GOING. I HAVE BOLTED US DOWN, FOR THE CHILD'S SAKE. OR MINE.\"",
  "\"WHEN YOU READ THIS: FOUR BOLTS. THEN LIFT WITH YOUR LEGS. LOVE, N.\"",
];
/* one embroidered mark for every secret; the sampler's empty border was waiting for them */
const SECRETS = ['spider', 'ride', 'kitten', 'parlour', 'cave', 'stars', 'bloom', 'ceilsea', 'bigfish', 'signal', 'tap', 'bounce'];
const MARKS = {
  spider: ['#.#.#.#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#.#.#.#'], ride: ['#...#..', '##.##..', '#####..', '#####.#', '.######', '.####.#', '.#..#..'], kitten: ['.......', '#.#....', '###....', '#####.#', '.#####.', '.#.#.#.', '.......'],
  parlour: ['.##....', '#..#...', '#..####', '.##.#.#', '.......', '#######', '#######'], cave: ['...#...', '..###..', '.#####.', '..#.#..', '..###..', '.......', '#.#.#.#'], stars: ['...#...', '...#...', '.#.#.#.', '#######', '.#.#.#.', '...#...', '...#...'],
  bloom: ['.##.##.', '#######', '.##.##.', '...#...', '.#.#...', '..##.#.', '...##..'], ceilsea: ['#######', '#.##.##', '.#..#..', '.......', '..#..#.', '##.##.#', '#######'], bigfish: ['..###..', '.#####.', '#####.#', '#######', '.#####.', '..###..', '.......'],
  signal: ['...#...', '..###..', '.#####.', '#######', '.##.##.', '.##.##.', '.#####.'], tap: ['..#....', '..#....', '..#....', '..#.#..', '.#####.', '.#####.', '..###..'], bounce: ['...#...', '..###..', '.#.#.#.', '...#...', '...#...', '.......', '#######'],
};
const MARKC = { spider: P.vio2, ride: P.iron3, kitten: P.iron4, parlour: P.gold1, cave: P.copper1, stars: P.blue2, bloom: P.green2, ceilsea: P.blue3, bigfish: P.blue2, signal: P.gold2, tap: P.copper2, bounce: P.red2 };

/* ---- stitching ---- */
const sam = { key: '', pages: [], i: 0, n: 0, hold: 0, lines: [], busy: false, queue: [], needleX: 440, needleY: 80 };
function wrap(s) { const out = []; let l = ''; for (const w of s.split(' ')) { const t = l ? l + ' ' + w : w; if (textW(t) > 104 && l) { out.push(l); l = w; } else l = t; } if (l) out.push(l); return out; }
function say(key, opt = {}) { const raw = TEXT[key] || opt.text || key; if (sam.key === key && sam.busy) return; if (sam.busy && opt.soft) { if (!sam.queue.some(q => q[0] === key)) sam.queue.push([key, opt]); return; } sam.key = key; sam.pages = raw.split('|'); sam.i = 0; startPage(); S.said[key] = 1; spark(); }
function sayOnce(key, opt) { if (!S.said[key]) say(key, opt); }
/* the same words, set as a caption for small screens and screen readers */
const sentence = s => s.toLowerCase().replace(/(^|[.?!:]"? +|")([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bi\b/g, 'I').replace(/\bi'/g, "I'").replace(/\bnana/g, 'Nana').replace(/\be\b(?= (to|again))/g, 'E').replace(/press h\b/g, 'press H');
function startPage() { const cap = document.getElementById('cap'); if (cap) cap.textContent = sentence(sam.pages[sam.i]); sam.lines = wrap(sam.pages[sam.i]); sam.n = 0; sam.total = sam.lines.reduce((a, l) => a + l.length, 0); sam.busy = true; sam.hold = 0; }
function updSampler() {
  if (!sam.lines.length) return; if (sam.n < sam.total) { sam.n = Math.min(sam.total, sam.n + .62); if (T % 5 === 0 && S.phase !== 'title') Snd.fx('stitch'); let c = 0; for (let j = 0; j < sam.lines.length; j++) { if (sam.n <= c + sam.lines[j].length) { sam.needleX = 348 + textW(sam.lines[j].slice(0, sam.n - c | 0)) + 2; sam.needleY = 57 + j * 7; break; } c += sam.lines[j].length; } }
  else { sam.hold++; const need = 66 + sam.total * 2.6; if (sam.i < sam.pages.length - 1) { if (sam.hold > need) { sam.i++; startPage(); } } else if (sam.busy && sam.hold > need * .8) { sam.busy = false; if (sam.queue.length) { const [k, o] = sam.queue.shift(); say(k, { ...o, soft: 0 }); } } sam.needleX = lerp(sam.needleX, 446, .05); sam.needleY = lerp(sam.needleY, 82, .05); }
}
/* a tug on the thread runs from you to the sampler whenever it has something to say */
let sparkT = 0, sparkX = 0, sparkY = 0;
function spark() { if (S.phase === 'title') return; sparkT = 1; sparkX = pl.x; sparkY = pl.y - S.grav * pl.h * .7; Snd.fx('tug'); }

/* ---- hints: the spider, asked directly ---- */
function hint() {
  const b = S.bolts, c = pl.carry, n = Object.values(b).reduce((a, v) => a + v, 0);
  if (!S.lamp && !S.titled) return "PULL THE CORD THAT HANGS JUST LEFT OF THE DESK.";
  if (S.latch < 2) { const q = item('candle'); if (!q.lit) return c === q ? "TAKE THE CANDLE TO THE STOVE. THERE'S AN EMBER." : "TAKE THE CANDLE FROM THE DESK. THE STOVE HAS AN EMBER."; return "HOLD THE LIT CANDLE TO THE LATCH ON THE DOLLHOUSE'S LEFT SIDE."; }
  if (!S.titled) return "THE DOOR ON THE FAR LEFT IS UNLATCHED. OPEN IT. WALK OUT.";
  if (S.jam) return pl.size === 'b' ? "THE CLOCK IS JAMMED INSIDE. GO OUT THE DOOR AND BE SMALL." : "HOP DOWN. THERE'S A GAP AT THE FOOT OF THE CLOCK. CLIMB INSIDE.";
  if (!S.stove) { const m = item('match'); if (m.sc === 1) return "CARRY THE GREAT MATCH TO THE STOVE."; return pl.size === 't' ? "CARRY THE MATCH BACK INTO THE DOLLHOUSE DOOR. IT GROWS WITH YOU." : "THINGS GROW THROUGH THE DOOR. OR DROP THE MATCH INTO THE DOLLHOUSE."; }
  if (!b.water) { if (!S.fed) return pl.size === 't' ? "FEED THE MOUSE UNDER THE FLOOR. THE HOLE IS BY THE BED." : "THE DRAIN UNDER THE RUG IS BOLTED FROM BELOW. BE SMALL. BRING BISCUIT."; if (S.vol < .1) return "TIP THE PAINTING. DROP THE BISCUIT IN THE DOLLHOUSE. STAND ON IT."; if (S.glass === 'shelf') return "BEFORE YOU DRAIN IT: SWIM UP TO THE HOURGLASS ON THE BOOKCASE."; return S.grate ? "LET IT DRAIN." : "THE DRAIN IS UNDER WHERE THE RUG WAS. SWIM DOWN. OPEN IT."; }
  if (!b.air) { if (S.glass === 'shelf') return S.friend ? "RIDE THE CAT UP TO THE BOOKCASE. CATS HATE THINGS ON SHELVES." : "FLOOD THE ROOM AGAIN, OR STACK SOMETHING ON THE BED TO REACH THE HOURGLASS."; if (!S.hatch) return "TURN THE HOURGLASS. WALK THE CEILING TO THE HATCH ON THE LEFT."; return "HATCH OPEN. NOW TURN THE HOURGLASS BACK AND STAND CLEAR."; }
  if (!b.time) { if (item('key').st === 'hook') return "LOOK IN THE TALL MIRROR. THEN TOUCH IT AGAIN AND TURN ROUND."; if (!S.wound) return "BRING THE WINDING KEY TO THE CLOCK."; if (S.tune) return "TURN THE CLOCK TO THREE. FINISH HER DANCE: BOARDS 7, 4, 5 FROM THE LEFT."; if (!S.friend) return "THE CAT SCARES THE BIRDS. A PAINTED FISH FALLS OUT WITH THE SEA. GIVE IT TO HIM."; return "TURN THE CLOCK TO NOON. JUMP ON FLOORBOARDS. MAKE THE BIRDS SING IN ORDER."; }
  if (!S.ended) return "LIFT THE DOLLHOUSE.";
  const left = SECRETS.filter(s => !S.secrets[s]); const H = { spider: "CLIMB TO THE LEDGE UNDER MY SAMPLER. SAY HELLO.", ride: "WHEN SMALL, TOUCH THE CAT.", kitten: "WALK OUT THE DOOR WITH THE CAT CLOSE BEHIND.", parlour: "SHRINK THE WINDING KEY. THERE'S A SMALL DOOR UNDER THE BED.", cave: "TAKE A SMALL LIT CANDLE UNDER THE FLOOR.", stars: "LAMP OFF, AT NIGHT, BE SMALL. TOUCH THE EIGHT STARS IN THE WALLPAPER.", bloom: "SOAK THE POT. THEN TURN THE CLOCK THROUGH A MORNING.", ceilsea: "FLOOD THE ROOM. THEN TURN THE HOURGLASS.", bigfish: "DROP THE FISH IN THE DOLLHOUSE.", signal: S.view ? "LIFT US HOME TO THE SNOW. SOMEONE THERE NEEDS A LIGHT TO SEE BY." : "AT NIGHT, STAND A LIT GIANT CANDLE BY THE WINDOW.", tap: "HOLD DOWN AND TOUCH THE DOLLHOUSE. IT USED TO TAP BACK.", bounce: "BE SMALL. BOUNCE ON THE BED. KEEP BOUNCING." };
  return left.length ? H[left[0]] : "YOU'VE FOUND EVERYTHING. GO AND WAVE IN THE MIRROR.";
}
function secret(k) { if (S.secrets[k]) return; S.secrets[k] = 1; Snd.fx('secret'); say(k); const i = SECRETS.indexOf(k); markT[k] = 60; const [mx, my] = markPos(i); for (let j = 0; j < 16; j++) puff(mx + 3, my + 3, rnd(-1, 1), rnd(-1, 1), pick([P.gold3, P.gold4, MARKC[k]]), 40, 'e'); save(); }
const markT = {}; const markPos = i => [349 + (i % 6) * 17.6 | 0, i < 6 ? 45 : 87];
