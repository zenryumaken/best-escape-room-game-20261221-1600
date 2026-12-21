// THE TIDE VAULT — pure simulation: state, actions, win/lose. No DOM, no clock,
// no unseeded randomness, so the autotest can solve the whole room deterministically.
import { CLUES, ITEMS, RING_SOLUTION, KEYPAD_CODE, VALVE_ORDER, TIDE_LIMIT_SECONDS, HINTS } from "./data.js";

export function newGame(seed = 1) {
  return {
    seed, time: 0, tide: 0.18,               // tide 0..1 of the room height
    rings: [3, 5, 6],                         // ring symbol index at the top marker
    lock1: false, lock2: false, lock3: false,
    keypad: "", keypadWrong: 0,
    power: false, valves: [],                 // valves bled, in order
    inventory: [], cluesFound: [], selected: null,
    chestOpen: false, crateOpen: false, bottleOpen: false,
    hintsUsed: 0, moves: 0, won: false, lost: false,
    message: "Ankle-deep already. Three locks between you and the sea door.",
    floaters: [],                             // {text, x, y, t, color} peak-juice feedback
    bursts: [],                               // {x, y, t, color} particle bursts
    shake: 0, flash: 0,
  };
}

const has = (s, id) => s.inventory.includes(id);
function give(s, id) { if (!has(s, id)) s.inventory.push(id); }
function clue(s, id, x, y) {
  if (!s.cluesFound.includes(id)) {
    s.cluesFound.push(id);
    const c = CLUES.find((k) => k.id === id);
    s.floaters.push({ text: "+ CLUE · " + c.name.toUpperCase(), x, y, t: 0, color: "#ffd166" });
  }
}
function burst(s, x, y, color) { s.bursts.push({ x, y, t: 0, color }); s.shake = Math.max(s.shake, 0.35); s.flash = 0.5; }
function say(s, text) { s.message = text; }

// Every player action goes through here; returns true when it changed the room.
export function act(s, action, arg) {
  if (s.won || s.lost) return false;
  s.moves++;
  switch (action) {
    case "ring": {
      if (s.lock1) { say(s, "The tide rings are locked open. One lock down."); return false; }
      s.rings[arg] = (s.rings[arg] + 1) % 8;
      burst(s, 640, 330, "#7fe7dc");
      if (s.rings.every((v, i) => v === RING_SOLUTION[i])) {
        s.lock1 = true; burst(s, 640, 330, "#ffd166");
        s.floaters.push({ text: "LOCK 1 OPEN!", x: 640, y: 210, t: 0, color: "#ffd166" });
        say(s, "MOON – WAVE – STAR. The great rings clunk into place. LOCK 1 OPEN.");
      } else say(s, "The ring grinds round. The top marker wants MOON, WAVE, STAR.");
      return true;
    }
    case "key": {
      if (s.lock2) { say(s, "The keypad glows green. The chest chain is already down."); return false; }
      if (arg === "C") { s.keypad = ""; return true; }
      if (s.keypad.length >= 4) s.keypad = "";
      s.keypad += arg;
      if (s.keypad.length === 4) {
        if (s.keypad === KEYPAD_CODE) {
          s.lock2 = true; s.chestOpen = true; give(s, "key"); clue(s, "chest", 1030, 430);
          burst(s, 1030, 470, "#ffd166");
          s.floaters.push({ text: "LOCK 2 OPEN! + BRASS KEY", x: 900, y: 300, t: 0, color: "#ffd166" });
          say(s, "4-1-7-2. The chain crashes into the water. Inside the chest: the BRASS KEY.");
        } else {
          s.keypadWrong++; s.keypad = ""; s.shake = 0.6;
          say(s, "Wrong code — the keypad buzzes. Count the bright rivet clusters again.");
        }
      } else say(s, "Keypad: " + s.keypad.padEnd(4, "·"));
      return true;
    }
    case "crate":
      clue(s, "crate", 250, 620);
      if (!s.crateOpen) { s.crateOpen = true; give(s, "fuse"); burst(s, 250, 620, "#ffd166");
        s.floaters.push({ text: "+ DRY FUSE", x: 250, y: 560, t: 0, color: "#a7f3d0" });
        say(s, "The floating crate holds a DRY FUSE in oilcloth."); }
      else say(s, "The crate bobs empty now.");
      return true;
    case "bottle":
      clue(s, "bottle", 430, 660);
      if (!s.bottleOpen) { s.bottleOpen = true; give(s, "note");
        s.floaters.push({ text: "+ TIDE NOTE", x: 430, y: 600, t: 0, color: "#a7f3d0" });
        say(s, "Bottle note: 'The rings remember the tide: moon, wave, star.'"); }
      else say(s, "'Moon, wave, star.' The note is already in your pocket.");
      return true;
    case "mural": clue(s, "mural", 210, 300); say(s, "Bright rivets in four clusters: 4 · 1 · 7 · 2 — hidden in plain sight."); return true;
    case "portrait": clue(s, "portrait", 210, 170); say(s, "The captain's eyes follow you. Under the frame: MOON first."); return true;
    case "chart": clue(s, "chart", 1080, 180); give(s, "chart"); say(s, "Tide chart: MOON, WAVE, STAR circled in order. You take it."); return true;
    case "periscope": clue(s, "periscope", 880, 240); say(s, "Periscope: harbour bell, grey sea, water at the third step outside too."); return true;
    case "gauge": clue(s, "gauge", 880, 380); say(s, "Pressure gauge in the red. Bleed the valves before the key will turn."); return true;
    case "marks": clue(s, "marks", 120, 470); say(s, "Chalk waterline marks: ANKLE (you are here), KNEE, WAIST. Hurry."); return true;
    case "lamp": clue(s, "lamp", 1120, 560); give(s, "lamp"); say(s, "You lift the storm lamp. The bright rivets shine in its light."); return true;
    case "wheel": clue(s, "wheel", 760, 620); give(s, "crank"); give(s, "wrench"); give(s, "oil");
      s.floaters.push({ text: "+ CRANK · WRENCH · OIL", x: 760, y: 560, t: 0, color: "#a7f3d0" });
      say(s, "Tool rack in the water: CRANK, WRENCH and an OIL CAN."); return true;
    case "fusebox": {
      clue(s, "fusebox", 880, 500);
      if (s.power) { say(s, "The fuse box hums. Power is on."); return false; }
      if (!has(s, "fuse")) { say(s, "One socket empty. Something dry and fuse-shaped would help — check the crate."); return false; }
      s.power = true; burst(s, 880, 500, "#7fe7dc");
      s.floaters.push({ text: "POWER ON!", x: 880, y: 430, t: 0, color: "#7fe7dc" });
      say(s, "Fuse seated. The vault lights surge — the valve manifold wakes up.");
      return true;
    }
    case "valve": {
      clue(s, "valves", 1080, 380);
      if (!s.power) { say(s, "The valves are dead without power. Fuse box first."); return false; }
      if (!has(s, "crank")) { say(s, "The manifold needs its CRANK. Look low, in the water."); return false; }
      const want = VALVE_ORDER[s.valves.length];
      if (arg === want) {
        s.valves.push(arg); burst(s, 1080, 380, "#a7f3d0");
        s.floaters.push({ text: "STEAM! " + s.valves.length + "/3 VALVES", x: 1010, y: 320, t: 0, color: "#a7f3d0" });
        say(s, arg.toUpperCase() + " valve bleeds steam. Pressure falling (" + s.valves.length + "/3).");
      } else { s.shake = 0.6; say(s, "Wrong order — pressure hammers back. Low to high: GREEN, BRASS, RED."); }
      return true;
    }
    case "door": {
      clue(s, "door", 640, 330);
      if (!s.lock1) { say(s, "The tide door: three rings unset, keyhole waiting. Rings first."); return false; }
      if (!s.lock2) { say(s, "Rings open, but the key is still chained in the chest. Keypad next."); return false; }
      if (!has(s, "key")) { say(s, "You need the BRASS KEY from the chest."); return false; }
      if (s.valves.length < 3) { say(s, "The key will not turn against the pressure. Bleed all three valves."); return false; }
      s.lock3 = true; s.won = true; burst(s, 640, 330, "#ffd166");
      s.floaters.push({ text: "THE TIDE DOOR OPENS!", x: 640, y: 200, t: 0, color: "#ffd166" });
      say(s, "The brass key turns — the sea door swings wide. YOU ESCAPED.");
      return true;
    }
    case "hint": {
      const i = Math.min(s.hintsUsed, HINTS.length - 1); s.hintsUsed++;
      say(s, "Hint: " + HINTS[i]); return true;
    }
    default: return false;
  }
}

// Advance water + juice timers by dt seconds (render loop only; logic stays pure).
export function tick(s, dt) {
  if (!s.won && !s.lost) {
    s.time += dt;
    s.tide = Math.min(1, 0.18 + (s.time / TIDE_LIMIT_SECONDS) * 0.72);
    if (s.time >= TIDE_LIMIT_SECONDS) { s.lost = true; say(s, "Waist-deep and rising. The vault keeps its secret — this time. Reset and run it back."); }
  }
  if (s.won) s.tide = Math.max(0.04, s.tide - dt * 0.12); // water drains out the open door
  for (const f of s.floaters) f.t += dt;
  for (const b of s.bursts) b.t += dt;
  s.floaters = s.floaters.filter((f) => f.t < 2.6);
  s.bursts = s.bursts.filter((b) => b.t < 1.4);
  s.shake = Math.max(0, s.shake - dt * 1.6);
  s.flash = Math.max(0, s.flash - dt * 1.8);
}

export function score(s) {
  return s.cluesFound.length * 100 + (s.lock1 ? 500 : 0) + (s.lock2 ? 500 : 0) +
    s.valves.length * 150 + (s.power ? 250 : 0) + (s.won ? 2000 + Math.max(0, TIDE_LIMIT_SECONDS - Math.floor(s.time)) * 2 : 0);
}
export const clueTotal = CLUES.length;
export const itemTotal = ITEMS.length;
