// THE TIDE VAULT v2 — data. Seven full-bleed views of one flooding harbour
// vault, 75 clickable hotspots, 44 named clues, 9 inventory items, 3 endings.
// Every count advertised in the title/README is counted from this file by
// tools/sim-test.mjs — nothing is advertised that is not really here.
export const TITLE = "THE TIDE VAULT";
export const TAGLINE = "7 Views · 75 Hotspots · 44 Clues · 3 Endings";
export const STORY = "The harbour vault is flooding at dawn. Explore seven views, turn the tide rings, " +
  "crack the rivet keypad, bleed the pressure valves, and walk out through the great sea door — " +
  "with the pearl crown, if you dare — before the tide takes the room.";

export const VIEWS = [
  { id: "door",    name: "THE TIDE DOOR",   sub: "Lock 1 · the rings" },
  { id: "chart",   name: "CHART ROOM",      sub: "Lock 2 · the keypad" },
  { id: "engine",  name: "ENGINE WALL",     sub: "Lock 3 · pressure & key" },
  { id: "hold",    name: "FLOODED HOLD",    sub: "crate, chest, periscope" },
  { id: "desk",    name: "KEEPER'S DESK",   sub: "logbook & locked drawer" },
  { id: "gallery", name: "PORTRAIT GALLERY", sub: "three keepers, three symbols" },
  { id: "vault",   name: "TREASURE VAULT",  sub: "sealed until Lock 2 opens", lockedUntil: "lock2" },
];

export const LOCKS = [
  { id: "rings",  name: "LOCK 1 · TIDE RINGS",    goal: "Align MOON – WAVE – STAR at the top marker" },
  { id: "keypad", name: "LOCK 2 · RIVET KEYPAD",  goal: "Enter the code hidden in the rivet constellation" },
  { id: "valves", name: "LOCK 3 · PRESSURE & KEY", goal: "Power, oil and bleed the valves, then turn the brass key" },
];

// Hotspot tuple: [id, view, kind, name, x, y, w, h, clueText|null, item|null, text]
// clueText non-null => one of the 44 named clues. Special ids (ring0.., keypad,
// valve-*, fusebox, chest, drawer, keyhole, treasure) are handled in sim.js.
const H = [
  // ---- THE TIDE DOOR (12) ----
  ["ring0","door","ring","Outer tide ring",390,120,500,500,null,null,"Click the outer ring to turn it."],
  ["ring1","door","ring","Middle tide ring",462,192,356,356,null,null,"Click the middle ring to turn it."],
  ["ring2","door","ring","Inner tide ring",530,260,220,220,null,null,"Click the inner ring to turn it."],
  ["keyhole","door","keyhole","Brass keyhole",596,326,88,88,null,null,"The brass keyhole. It will not turn while pressure holds the door."],
  ["plaque","door","plaque","Door inscription",96,150,210,120,"Carved deep: “MOON · WAVE · STAR — the order the tide remembers.”",null,""],
  ["porthole","door","porthole","Porthole",974,138,190,190,"Through the porthole: dawn over the harbour, and the water already at the third step.",null,""],
  ["lanternL","door","lantern","Storm lantern",120,360,90,150,null,null,"It still burns, steady as a heartbeat."],
  ["lanternR","door","lantern","Storm lantern",1070,360,90,150,"Its light makes the bright rivets shine. You take the lamp.", "lamp",""],
  ["winch","door","winch","Chain winch",250,470,150,130,null,"crank","A spare CRANK hangs on the winch. You take it."],
  ["grate","door","grate","Floor grate",880,520,220,90,"Water jets up through the grate. The drain stays sealed until the valves are bled.",null,""],
  ["bellrope","door","rope","Bell rope",330,110,60,240,"The harbour bell rope. It rings by itself whenever a great lock opens.",null,""],
  ["tidemarks","door","marks","Waterline marks",92,540,150,110,"Chalk marks from the last keeper: ANKLE · KNEE · WAIST. You are at ankle. Hurry.",null,""],
  // ---- CHART ROOM (11) ----
  ["mural","chart","mural","Rivet constellation",60,100,380,300,"Four clusters of bright rivets: 4 · 1 · 7 · 2. A code, hiding in plain sight.",null,""],
  ["tidechart","chart","chart","Tide chart",470,100,270,200,"Three symbols circled in red, in order: MOON, WAVE, STAR. You take the chart.","chart",""],
  ["keypad","chart","keypad","Rivet keypad",960,130,250,440,null,null,"Four digits. The rivets know them."],
  ["compassrose","chart","compass","Compass rose",770,320,160,160,"The needle ignores north. It points, trembling, at the STAR ring on the great door.",null,""],
  ["maptable","chart","table","Vault plan table",60,430,380,190,"The vault plan: seven views — door, chart room, engine wall, hold, desk, gallery, and a sealed vault.",null,""],
  ["bottleshelf","chart","bottles","Bottle shelf",470,320,270,80,"Every bottle holds a note. Every note says the same thing: moon, wave, star.",null,""],
  ["sextant","chart","sextant","Brass sextant",770,500,80,110,null,null,"Polished by a hundred dawns. Useless indoors, beautiful anyway."],
  ["globe","chart","globe","Harbour globe",860,490,90,120,"The harbour is painted upside down. Under the paint, faint: what rises must be bled low to high.",null,""],
  ["window","chart","window","Storm window",770,100,160,200,null,null,"Rain hammers the glass. The sea is coming up the steps."],
  ["chalkboard","chart","board","Pressure chalkboard",470,560,270,90,"Chalked pressures: GREEN lowest, BRASS middle, RED highest. Bleed low to high!",null,""],
  ["telescope","chart","telescope","Telescope",470,420,270,120,"Pointed at the harbour bell. Dawn in ten minutes — and the tide with it.",null,""],
  // ---- ENGINE WALL (11) ----
  ["fusebox","engine","fusebox","Fuse box",90,140,200,260,"One socket empty, one fuse blown. It wants a dry fuse.",null,""],
  ["valve-green","engine","valve","Sea-green valve",430,180,170,170,null,null,"The sea-green valve. Lowest pressure, the chalkboard said."],
  ["valve-brass","engine","valve","Brass valve",640,180,170,170,null,null,"The brass valve. Middle pressure."],
  ["valve-red","engine","valve","Rust-red valve",850,180,170,170,null,null,"The rust-red valve. Highest pressure — and rusted stiff."],
  ["gauge","engine","gauge","Pressure gauge",1060,150,160,160,"Needle buried in the red. The valves must be bled before the key will turn.",null,""],
  ["pipes","engine","pipes","Pipe organ",400,420,660,150,"The pipes hum three notes, low to high: green, brass, red.",null,""],
  ["cranksocket","engine","socket","Crank socket",120,470,170,170,"A square socket in the manifold. A crank would fit it exactly.",null,""],
  ["furnace","engine","furnace","Furnace",1060,380,170,240,null,null,"Cold. The tide put it out years ago."],
  ["toolbox","engine","toolbox","Toolbox",320,540,200,110,null,"wrench","Inside: a heavy WRENCH. You take it."],
  ["tank","engine","tank","Pressure tank",560,560,260,110,"Stamped on the tank: “BLEED LOW → HIGH, OR THE DOOR HOLDS.”",null,""],
  ["lever","engine","lever","Drain lever",880,520,90,150,"The drain lever. Dead until power returns to the engine wall.",null,""],
  // ---- FLOODED HOLD (11) ----
  ["crate","hold","crate","Floating crate",120,430,280,190,"Inside, wrapped in oilcloth: a dry FUSE.","fuse",""],
  ["chest","hold","chest","Chained chest",880,380,300,240,"The chain drops when the keypad accepts the code. Inside waits the BRASS KEY.",null,""],
  ["periscope","hold","periscope","Periscope",560,120,110,330,"Through it: the harbour bell, gulls, and a roof hatch you will never reach. The door is the way.",null,""],
  ["marks","hold","marks","Waterline marks",90,150,180,150,"ANKLE · KNEE · WAIST. The chalk is fresh. Someone escaped this way before.",null,""],
  ["barrels","hold","barrels","Barrels",300,300,220,180,null,null,"Salt pork, lamp oil gone to sludge, and one very surprised crab."],
  ["net","hold","net","Fishing net",700,140,180,220,"Tangl­ed in the net: a bottle with a TIDE NOTE — “the rings remember: moon, wave, star.”","note",""],
  ["anchorprop","hold","anchor","Old anchor",430,470,170,170,"Engraved on the anchor: 3 · 7 · 1 — the keeper's lucky number, worn bright by thumbs.",null,""],
  ["ropecoil","hold","rope","Rope coil",640,500,150,120,null,null,"Good rope. No window to climb to. The door, always the door."],
  ["bucket","hold","bucket","Bucket",820,560,110,100,null,null,"You could bail. The sea has other plans."],
  ["hatch","hold","hatch","Roof hatch",950,110,220,140,"Rusted shut. Even oiled, it is twenty feet up. A decoy the tide built.",null,""],
  ["fish","hold","fish","Tide fish",480,600,180,70,"A silver fish circles your ankles, perfectly calm. The vault is becoming the sea.",null,""],
  // ---- KEEPER'S DESK (11) ----
  ["logbook","desk","book","Keeper's logbook",470,430,300,150,"Last entry: “Drawer still set to the year the vault drowned — 3·7·1. Crown stays in the vault. Forgive me.”",null,""],
  ["drawer","desk","drawer","Locked drawer",450,568,340,92,null,null,"Three digit wheels. Click a wheel to turn it."],
  ["desklamp","desk","lamp","Desk lamp",850,330,110,190,null,null,"Green glass, warm light, no help at all with the water."],
  ["letters","desk","letters","Keeper's letters",120,430,220,140,"“If the tide ever takes the vault, the pearl crown goes with it. It is in the sealed vault, behind Lock 2.”",null,""],
  ["compass","desk","compass","Pocket compass",830,540,110,110,"The needle spins whenever you face the sealed vault. Something magnetic — or guilty — is in there.",null,""],
  ["pocketwatch","desk","watch","Pocket watch",360,470,90,90,"Ten minutes to the dawn tide. It is ticking louder than it should.",null,""],
  ["bookshelf","desk","books","Bookshelf",90,110,330,280,"“Tide Tables, vol. IX”: bleed pressure low to high — green, then brass, then red.",null,""],
  ["teacup","desk","cup","Teacup",700,470,80,60,null,null,"Still warm. The keeper left in a hurry — or is still here."],
  ["painting","desk","painting","Crown painting",560,110,330,240,"A painting of the pearl crown on black velvet. Someone loved it enough to seal it away.",null,""],
  ["inkwell","desk","ink","Inkwell",790,470,60,60,null,null,"The ink is seawater now. Everything is seawater now."],
  ["coat","desk","coat","Keeper's coat",980,140,170,380,"The coat pocket is empty but warm. A name stitched inside: “M. WAVE, keeper.”",null,""],
  // ---- PORTRAIT GALLERY (10) ----
  ["captain","gallery","portrait","Captain Moon",70,110,220,320,"Captain MOON, first keeper. Painted under the frame: MOON first, always.",null,""],
  ["keeper2","gallery","portrait","Keeper Wave",330,110,220,320,"Keeper WAVE, second keeper. Her portrait ripples like water: WAVE second.",null,""],
  ["keeper3","gallery","portrait","Keeper Star",590,110,220,320,"Keeper STAR, third keeper. His eyes are painted stars: STAR last.",null,""],
  ["wavepainting","gallery","painting","The Great Wave",850,110,360,260,null,null,"A wave taller than the harbour. It is coming through the frame. Slowly."],
  ["plaque1","gallery","plaque","Foundation plaque",220,500,250,110,"This vault was founded in the year 1371, and drowned the same winter.",null,""],
  ["plaque2","gallery","plaque","Keepers plaque",500,500,250,110,null,null,"Three keepers, three symbols, one door. The rest is water-stained away."],
  ["sconce","gallery","sconce","Candle sconce",770,500,70,130,null,null,"The candle burns blue at the edges. Salt in the air."],
  ["tapestry","gallery","tapestry","Vault tapestry",990,390,220,180,"The tapestry shows the vault drained and glittering: gold, gems, and the pearl crown on its stand.",null,""],
  ["mirror","gallery","mirror","Tall mirror",850,390,120,240,"In the mirror, the great door stands open behind you. You turn. It does not. Not yet.",null,""],
  ["bust","gallery","bust","Marble bust",70,470,120,180,null,null,"The first keeper, in marble. Someone has put a tiny paper crown on her."],
  // ---- TREASURE VAULT (9) ----
  ["treasure","vault","treasure","Treasure chest",440,380,400,260,null,null,"The great chest. It opens for whoever bothered with Lock 2."],
  ["pearlcrown","vault","crown","Pearl crown",580,210,130,110,"The pearl crown of the harbour queens. Take it, and your ending changes.","crown",""],
  ["goldpiles","vault","gold","Gold piles",90,500,300,150,null,null,"More gold than a keeper earns in ten lifetimes. Too heavy to swim with."],
  ["ledger","vault","book","Vault ledger",920,470,260,140,"The ledger's last line: “Whoever leaves with the crown, leaves a legend. Whoever leaves without, leaves alive.”",null,""],
  ["gemcase","vault","gems","Gem case",120,220,240,200,null,null,"Rubies like drops of the dawn. The case is bolted down. Of course it is."],
  ["coinsacks","vault","sacks","Coin sacks",900,300,240,160,null,null,"Sacks of harbour pennies. A fortune in small change."],
  ["sceptre","vault","sceptre","Coral sceptre",400,240,60,220,null,null,"Coral and silver. It hums faintly, like the pipes."],
  ["vaultwheel","vault","wheel","Vault wheel",1040,110,170,170,"The vault wheel. It would drain this room — once the great door is open.",null,""],
  ["goblets","vault","goblets","Golden goblets",700,560,220,100,null,null,"Twelve goblets, one for each keeper who never came back."],
];
export const HOTSPOTS = H.map(h => ({
  id: h[0], view: h[1], kind: h[2], name: h[3], x: h[4], y: h[5], w: h[6], h: h[7],
  clue: h[8], item: h[9], text: h[10],
}));
export const CLUES = HOTSPOTS.filter(h => h.clue).map(h => ({ id: h.id, name: h.name, text: h.clue }));
export const ITEMS = [
  { id: "fuse",   name: "DRY FUSE" },
  { id: "key",    name: "BRASS KEY" },
  { id: "crank",  name: "CRANK" },
  { id: "oil",    name: "OIL CAN" },
  { id: "wrench", name: "WRENCH" },
  { id: "note",   name: "TIDE NOTE" },
  { id: "chart",  name: "TIDE CHART" },
  { id: "lamp",   name: "STORM LAMP" },
  { id: "crown",  name: "PEARL CROWN" },
];
export const RING_SYMBOLS = ["MOON", "WAVE", "STAR", "SHELL", "ANCHOR", "BELL", "FISH", "KEY"];
export const RING_SOLUTION = [0, 1, 2];          // MOON, WAVE, STAR at the top marker
export const RING_START = [4, 5, 6];             // ANCHOR, BELL, FISH showing at start
export const KEYPAD_CODE = "4172";               // rivet clusters 4-1-7-2
export const DRAWER_CODE = "371";                // the year the vault drowned
export const VALVE_ORDER = ["green", "brass", "red"]; // low to high pressure
export const TIDE_LIMIT_SECONDS = 600;           // ten minutes to the dawn tide
export const ENDINGS = [
  { id: "escaped",  name: "ESCAPED",        text: "You walk out into the dawn as the vault sighs and drains behind you." },
  { id: "treasure", name: "TREASURE ENDING", text: "You walk out into the dawn wearing the pearl crown. The harbour will talk for a century." },
  { id: "drowned",  name: "THE TIDE TAKES YOU", text: "The water reaches your waist, then your shoulders. The vault keeps its keepers." },
];
export const HINTS = [
  "The keepers left the ring order everywhere: MOON, WAVE, STAR. Click each ring on the great door to turn it.",
  "Count the bright rivet clusters in the chart room: 4, 1, 7, 2. Type that into the keypad — it also unseals the treasure vault.",
  "Fuse from the hold crate into the fuse box, oil from the desk drawer (3·7·1) on the rusted valves, crank on the manifold, bleed GREEN → BRASS → RED, then turn the brass key.",
];
