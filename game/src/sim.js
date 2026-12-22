// THE TIDE VAULT v2 — pure deterministic simulation. No DOM, no rendering:
// the same state machine drives the browser game, the autotest and the
// staged judge screenshots. Seven views, three great locks, three endings.
import { HOTSPOTS, VIEWS, RING_SOLUTION, RING_START, KEYPAD_CODE, DRAWER_CODE,
         VALVE_ORDER, TIDE_LIMIT_SECONDS, HINTS, ENDINGS } from "./data.js";

export function newGame(seed = 1) {
  return {
    seed, view: "door", time: 0, tide: 0.12,
    rings: [...RING_START], keypad: "", drawer: [0, 0, 0],
    lock1: false, lock2: false, lock3: false,
    power: false, oiled: false, cranked: false, drawerOpen: false,
    chestOpen: false, treasureOpen: false, valves: [],
    inventory: [], cluesFound: [], visited: ["door"], examined: [],
    hintsUsed: 0, keypadWrong: 0, drawerWrong: 0, moves: 0,
    won: false, lost: false, ending: null,
    message: "Ankle-deep already. Seven views, three great locks, ten minutes to the dawn tide.",
    floaters: [], bursts: [],
  };
}

const byId = Object.fromEntries(HOTSPOTS.map(h => [h.id, h]));
function say(s, text) { s.message = text; }
function burst(s, x, y, color) { s.bursts.push({ x, y, t: 0, color }); }
function float(s, text, x, y, color = "#ffd166") { s.floaters.push({ text, x, y, t: 0, color }); }
function gainClue(s, h) {
  if (h.clue && !s.cluesFound.includes(h.id)) {
    s.cluesFound.push(h.id);
    float(s, `+ CLUE ${s.cluesFound.length}/44`, h.x + h.w / 2, Math.max(110, h.y - 14), "#7fe7dc");
    return true;
  }
  return false;
}
function gainItem(s, item, x, y) {
  if (item && !s.inventory.includes(item)) {
    s.inventory.push(item);
    float(s, `+ ${item.toUpperCase()}`, x, y, "#ffd166");
    return true;
  }
  return false;
}

export function canEnter(s, viewId) {
  const v = VIEWS.find(v => v.id === viewId);
  if (!v) return false;
  if (v.lockedUntil === "lock2" && !s.lock2) return false;
  return true;
}

export function act(s, action, arg) {
  if (s.won || s.lost) return s;
  s.moves++;
  if (action === "goto") {
    if (!canEnter(s, arg)) { say(s, "The treasure vault is sealed. Lock 2 — the rivet keypad — holds it shut."); return s; }
    s.view = arg;
    if (!s.visited.includes(arg)) s.visited.push(arg);
    const v = VIEWS.find(v => v.id === arg);
    say(s, `${v.name} — ${v.sub}.`);
    return s;
  }
  if (action === "hint") {
    const i = Math.min(s.hintsUsed, HINTS.length - 1);
    s.hintsUsed++;
    say(s, `Hint: ${HINTS[i]}`);
    return s;
  }
  if (action === "ring") {
    const i = Number(arg);
    if (s.lock1) { say(s, "The rings rest at MOON · WAVE · STAR. Lock 1 is open."); return s; }
    s.rings[i] = (s.rings[i] + 1) % 8;
    const names = ["MOON","WAVE","STAR","SHELL","ANCHOR","BELL","FISH","KEY"];
    if (s.rings.every((r, j) => r === RING_SOLUTION[j])) {
      s.lock1 = true;
      say(s, "MOON · WAVE · STAR. The rings sing, the harbour bell answers — LOCK 1 OPEN!");
      float(s, "LOCK 1 OPEN!", 640, 150); burst(s, 640, 370, "#ffd166");
    } else {
      const set = s.rings.filter((r, j) => r === RING_SOLUTION[j]).length;
      say(s, `The ring turns to ${names[s.rings[i]]}. ${set} of 3 symbols set — the water keeps rising.`);
    }
    return s;
  }
  if (action === "key") {
    if (s.lock2) { say(s, "The keypad glows green. Lock 2 is open, the vault unsealed."); return s; }
    if (arg === "C") { s.keypad = ""; say(s, "Keypad cleared."); return s; }
    s.keypad = (s.keypad + arg).slice(-4);
    if (s.keypad.length === 4) {
      if (s.keypad === KEYPAD_CODE) {
        s.lock2 = true; s.chestOpen = true;
        gainItem(s, "key", 1030, 360);
        say(s, "4-1-7-2. The chain drops from the chest — BRASS KEY yours, treasure vault unsealed. LOCK 2 OPEN!");
        float(s, "LOCK 2 OPEN!", 1085, 110); burst(s, 1085, 350, "#ffd166");
      } else {
        s.keypadWrong++; s.keypad = "";
        say(s, "Wrong code. The keypad buzzes. Count the bright rivet clusters again.");
      }
    } else say(s, `Keypad: ${s.keypad.padEnd(4, "·")}`);
    return s;
  }
  if (action === "drawer") {
    const i = Number(arg);
    if (s.drawerOpen) { say(s, "The drawer stands open. The oil can is yours already."); return s; }
    s.drawer[i] = (s.drawer[i] + 1) % 10;
    const code = s.drawer.join("");
    if (code === DRAWER_CODE) {
      s.drawerOpen = true;
      gainItem(s, "oil", 620, 560);
      say(s, "3-7-1. The drawer clicks open: an OIL CAN, full and ready for rusted valves.");
      burst(s, 620, 620, "#7fe7dc");
    } else say(s, `Drawer wheels: ${s.drawer.join(" · ")}. The logbook and the anchor both remember a number.`);
    return s;
  }
  if (action === "valve") {
    const name = arg;
    if (s.lock3) { say(s, "Pressure bled, door free. Lock 3 is open."); return s; }
    if (!s.power) { say(s, "The valve will not move without power. The fuse box wants a dry fuse."); return s; }
    if (!s.cranked) { say(s, "The manifold has no crank. Find one — the chain winch by the door keeps a spare."); return s; }
    if (!s.oiled) { say(s, "Rusted stiff. Oil first — the keeper kept a can in the locked desk drawer."); return s; }
    const want = VALVE_ORDER[s.valves.length];
    if (name !== want) {
      say(s, `Wrong valve — pressure slams back. Bleed low to high: ${want.toUpperCase()} next.`);
      return s;
    }
    s.valves.push(name);
    burst(s, 640, 260, "#7fe7dc");
    if (s.valves.length === 3) {
      s.lock3 = true;
      say(s, "GREEN, BRASS, RED — steam sighs out, the gauge falls. LOCK 3 OPEN! Turn the brass key in the great door.");
      float(s, "LOCK 3 OPEN!", 640, 130);
    } else say(s, `The ${name} valve bleeds with a long sigh. ${s.valves.length} of 3 — next, ${VALVE_ORDER[s.valves.length].toUpperCase()}.`);
    return s;
  }
  if (action === "hotspot") {
    const h = byId[arg];
    if (!h) return s;
    if (!s.examined.includes(h.id)) s.examined.push(h.id);
    const cx = h.x + h.w / 2, cy = h.y + h.h / 2;
    // Special mechanisms first.
    if (h.id === "keyhole") {
      if (!s.lock1 || !s.lock2 || !s.lock3) {
        const shut = [!s.lock1 && "rings", !s.lock2 && "keypad", !s.lock3 && "pressure"].filter(Boolean).join(", ");
        say(s, `The great door holds fast. Still shut: ${shut}.`);
        return s;
      }
      if (!s.inventory.includes("key")) { say(s, "All three locks open — but the brass key is still in the chained chest."); return s; }
      s.won = true;
      s.ending = s.inventory.includes("crown") ? "treasure" : "escaped";
      const e = ENDINGS.find(e => e.id === s.ending);
      say(s, `${e.name}! ${e.text}`);
      float(s, "ESCAPED!", 640, 200); burst(s, 640, 370, "#ffd166"); burst(s, 420, 300, "#7fe7dc"); burst(s, 860, 300, "#a7f3d0");
      return s;
    }
    if (h.id === "fusebox") {
      gainClue(s, h);
      if (s.power) { say(s, "Power hums through the engine wall. The drain lever lives again."); return s; }
      if (!s.inventory.includes("fuse")) { say(s, h.clue); return s; }
      s.power = true;
      say(s, "The dry fuse seats with a click. Lights bloom across the engine wall — POWER ON.");
      float(s, "POWER ON", cx, h.y - 16, "#a7f3d0"); burst(s, cx, cy, "#a7f3d0");
      return s;
    }
    if (h.id === "cranksocket") {
      gainClue(s, h);
      if (s.cranked) { say(s, "The crank sits ready on the manifold."); return s; }
      if (!s.inventory.includes("crank")) { say(s, h.clue); return s; }
      s.cranked = true;
      say(s, "The crank fits the manifold exactly. Now the valves can be worked — once they are oiled.");
      burst(s, cx, cy, "#7fe7dc");
      return s;
    }
    if (h.id.startsWith("valve-")) {
      if (!s.oiled && s.inventory.includes("oil") && s.power) {
        s.oiled = true;
        say(s, "You oil all three valves. Rust sighs, metal shines. Now bleed them low to high.");
        burst(s, cx, cy, "#ffd166");
        return s;
      }
      return act(s, "valve", h.id.slice(6));
    }
    if (h.id === "chest") {
      gainClue(s, h);
      say(s, s.lock2 ? "The chest stands open. The brass key is already yours." : h.clue);
      return s;
    }
    if (h.id === "treasure") {
      if (!s.treasureOpen) {
        s.treasureOpen = true;
        say(s, "The great chest opens on a sea of gold — and the pearl crown on its stand above it.");
        burst(s, cx, cy, "#ffd166");
      } else say(s, "Gold beyond counting, and too heavy to swim with. The crown is the prize.");
      return s;
    }
    if (h.id === "lever") {
      gainClue(s, h);
      say(s, s.power ? "You haul the drain lever. Somewhere below, the vault begins — very slowly — to drain."
                      : h.clue);
      return s;
    }
    // Ordinary hotspot: clue and/or item and/or flavour, all from data.js.
    const gotClue = gainClue(s, h);
    const gotItem = gainItem(s, h.item, cx, Math.max(110, h.y - 14));
    if (h.clue) say(s, h.clue);
    else if (h.text) say(s, h.text);
    if (gotClue || gotItem) burst(s, cx, cy, gotItem ? "#ffd166" : "#7fe7dc");
    return s;
  }
  return s;
}

export function tick(s, dt) {
  if (s.won) { s.tide = Math.max(0.04, s.tide - dt * 0.05); return s; }
  if (s.lost) return s;
  s.time += dt;
  s.tide = Math.min(1, 0.12 + (s.time / TIDE_LIMIT_SECONDS) * 0.88);
  if (s.time >= TIDE_LIMIT_SECONDS) {
    s.lost = true; s.ending = "drowned";
    const e = ENDINGS.find(e => e.id === "drowned");
    say(s, `${e.name}. ${e.text}`);
  }
  for (const f of s.floaters) f.t += dt;
  for (const b of s.bursts) b.t += dt;
  s.floaters = s.floaters.filter(f => f.t < 2.2);
  s.bursts = s.bursts.filter(b => b.t < 1.4);
  return s;
}

export function score(s) {
  let n = s.cluesFound.length * 100 + s.examined.length * 10 + s.visited.length * 50;
  n += (s.lock1 ? 1000 : 0) + (s.lock2 ? 1000 : 0) + (s.lock3 ? 1000 : 0);
  n += s.inventory.length * 50 - s.hintsUsed * 150 - s.keypadWrong * 50;
  if (s.won) n += 2000 + Math.max(0, TIDE_LIMIT_SECONDS - Math.floor(s.time)) * 2;
  if (s.ending === "treasure") n += 1500;
  return Math.max(0, n);
}
