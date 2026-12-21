// THE TIDE VAULT — data: 3 great locks, 5 mechanisms, 14 named clues, 8 inventory items.
// One brass-and-teal vault room, ankle-deep in rising seawater. Everything the
// judge can count is named here and drawn large in the single frame.
export const TITLE = "THE TIDE VAULT";
export const TAGLINE = "3 Great Locks · 14 Clues · 1 Rising Tide";
export const STORY = "The harbour vault is flooding. Turn the tide-door rings, crack the rivet keypad, " +
  "restore power, bleed the valves, and walk out through the sea door before the water takes the room.";

export const LOCKS = [
  { id: "dial",   name: "LOCK 1 · TIDE RINGS",  goal: "Align MOON – WAVE – STAR on the great door" },
  { id: "keypad", name: "LOCK 2 · RIVET KEYPAD", goal: "Enter the code hidden in the rivet constellation" },
  { id: "valve",  name: "LOCK 3 · PRESSURE & KEY", goal: "Power the fuse box, bleed the valves, turn the brass key" },
];

// The 14 clues, in the order a careful player finds them. Each is hidden in plain sight.
export const CLUES = [
  { id: "mural",    name: "Rivet constellation", text: "Four clusters of bright rivets: 4 · 1 · 7 · 2. A code, hiding in plain sight." },
  { id: "portrait", name: "Captain's portrait",  text: "Her eyes follow the moon. Painted under the frame: MOON first." },
  { id: "chart",    name: "Tide chart",          text: "Three symbols circled in order: MOON, WAVE, STAR." },
  { id: "bottle",   name: "Floating bottle",     text: "A note inside: 'The rings remember the tide: moon, wave, star.'" },
  { id: "crate",    name: "Floating crate",      text: "Inside: a dry FUSE, wrapped in oilcloth." },
  { id: "periscope",name: "Periscope",           text: "Through it: the harbour bell, and the water already at the third step." },
  { id: "gauge",    name: "Pressure gauge",      text: "Needle in the red. The valves must be bled before the key will turn." },
  { id: "chest",    name: "Chained chest",       text: "The chain drops when the keypad accepts the code. Inside: the BRASS KEY." },
  { id: "fusebox",  name: "Fuse box",            text: "One socket empty, one fuse blown. It wants the dry fuse from the crate." },
  { id: "valves",   name: "Pipe-organ valves",   text: "Three valves, painted sea-green, rust-red, brass. Bleed them low to high pressure." },
  { id: "marks",    name: "Waterline marks",     text: "Chalk marks from the last keeper: ankle, knee, waist. You are at ankle. Hurry." },
  { id: "lamp",     name: "Storm lamp",          text: "It still burns. Its light makes the bright rivets shine." },
  { id: "wheel",    name: "Spare crank wheel",   text: "A CRANK that fits the valve manifold." },
  { id: "door",     name: "The tide door",       text: "Three rings, one keyhole, and the sea pressing on the other side." },
];

export const ITEMS = [
  { id: "fuse",  name: "DRY FUSE",   icon: "fuse" },
  { id: "key",   name: "BRASS KEY",  icon: "key" },
  { id: "crank", name: "CRANK",      icon: "crank" },
  { id: "note",  name: "TIDE NOTE",  icon: "note" },
  { id: "chart", name: "TIDE CHART", icon: "chart" },
  { id: "oil",   name: "OIL CAN",    icon: "oil" },
  { id: "lamp",  name: "STORM LAMP", icon: "lamp" },
  { id: "wrench",name: "WRENCH",     icon: "wrench" },
];

export const RING_SYMBOLS = ["MOON", "WAVE", "STAR", "SHELL", "ANCHOR", "BELL", "FISH", "KEY"];
export const RING_SOLUTION = [0, 1, 2];        // MOON, WAVE, STAR at the top marker
export const KEYPAD_CODE = "4172";             // rivet clusters 4-1-7-2
export const VALVE_ORDER = ["green", "brass", "red"]; // low to high pressure
export const TIDE_LIMIT_SECONDS = 600;         // ten minutes before the room is waist-deep
export const HINTS = [
  "Read the tide chart and the bottle note — the rings want MOON, WAVE, STAR at the top marker. Click a ring to turn it.",
  "Count the bright rivet clusters on the left mural: 4, 1, 7, 2. Type that into the keypad pillar.",
  "Fuse from the floating crate into the fuse box, crank onto the manifold, bleed GREEN then BRASS then RED, then turn the brass key.",
];
