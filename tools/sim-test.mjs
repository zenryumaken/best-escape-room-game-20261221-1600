// THE TIDE VAULT v2 autotest: advertised counts counted from data, full
// solve to both winning endings, wrong paths, timer loss, determinism.
import { newGame, act, tick, score, canEnter } from "../game/src/sim.js";
import { VIEWS, HOTSPOTS, CLUES, ITEMS, ENDINGS, LOCKS } from "../game/src/data.js";
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : (fail++, console.log("FAIL", name)); };

// Advertised depth, counted from the data itself.
ok("7 views", VIEWS.length === 7);
ok("75 hotspots", HOTSPOTS.length === 75);
ok("44 clues", CLUES.length === 44);
ok("9 items", ITEMS.length === 9);
ok("3 endings", ENDINGS.length === 3);
ok("3 locks", LOCKS.length === 3);
ok("every view has 9+ hotspots", VIEWS.every(v => HOTSPOTS.filter(h => h.view === v.id).length >= 9));
ok("every hotspot clickable size", HOTSPOTS.every(h => h.w >= 40 && h.h >= 40));
ok("unique hotspot ids", new Set(HOTSPOTS.map(h => h.id)).size === HOTSPOTS.length);

const RINGS = [0, 1, 2].flatMap(i => Array(4).fill(["ring", i]));
function solve(treasure) {
  const s = newGame(7);
  const seq = [
    ["goto", "hold"], ["hotspot", "crate"], ["hotspot", "net"], ["hotspot", "anchorprop"],
    ["goto", "door"], ["hotspot", "winch"], ["hotspot", "plaque"], ...RINGS,
    ["goto", "chart"], ["hotspot", "mural"], ["hotspot", "tidechart"],
    ["key", "4"], ["key", "1"], ["key", "7"], ["key", "2"],
    ["goto", "desk"], ["hotspot", "logbook"],
    ["drawer", 0], ["drawer", 0], ["drawer", 0],
    ...Array(7).fill(["drawer", 1]), ["drawer", 2],
    ["goto", "engine"], ["hotspot", "fusebox"], ["hotspot", "cranksocket"],
    ["hotspot", "valve-green"], // oils
    ["valve", "green"], ["valve", "brass"], ["valve", "red"],
  ];
  if (treasure) seq.push(["goto", "vault"], ["hotspot", "treasure"], ["hotspot", "pearlcrown"]);
  seq.push(["goto", "door"], ["hotspot", "keyhole"]);
  for (const [a, arg] of seq) act(s, a, arg);
  return s;
}
const esc = solve(false);
ok("lock1 open", esc.lock1); ok("lock2 open", esc.lock2); ok("lock3 open", esc.lock3);
ok("escaped ending", esc.won && esc.ending === "escaped");
ok("power+oil+crank", esc.power && esc.oiled && esc.cranked);
ok("drawer open, oil held", esc.drawerOpen && esc.inventory.includes("oil"));
ok("key+fuse held", esc.inventory.includes("key") && esc.inventory.includes("fuse"));
ok("score high", score(esc) > 6000);

const rich = solve(true);
ok("treasure ending", rich.won && rich.ending === "treasure" && rich.inventory.includes("crown"));
ok("treasure scores more", score(rich) > score(esc));

// Every clue in the game is actually reachable: examine all 75 hotspots.
const all = newGame(3);
act(all, "key", "4"); act(all, "key", "1"); act(all, "key", "7"); act(all, "key", "2"); // unseal vault
for (const h of HOTSPOTS) { all.view = h.view; act(all, "hotspot", h.id); }
ok("all 44 clues reachable", all.cluesFound.length === 44);
ok("all 75 hotspots examinable", all.examined.length === 75);

// Wrong paths stay wrong.
const wrong = newGame(1);
ok("vault sealed before lock2", !canEnter(wrong, "vault"));
act(wrong, "goto", "vault"); ok("goto sealed vault refused", wrong.view === "door");
act(wrong, "key", "9"); act(wrong, "key", "9"); act(wrong, "key", "9"); act(wrong, "key", "9");
ok("wrong code rejected", !wrong.lock2 && wrong.keypadWrong === 1);
act(wrong, "hotspot", "keyhole"); ok("door shut before locks", !wrong.won);
act(wrong, "valve", "green"); ok("valve needs power", wrong.valves.length === 0);
act(wrong, "hotspot", "fusebox"); ok("fusebox needs fuse", !wrong.power);

const order = newGame(1);
for (const [a, arg] of [["goto", "hold"], ["hotspot", "crate"], ["goto", "door"], ["hotspot", "winch"],
  ["goto", "desk"], ["drawer", 0], ["drawer", 0], ["drawer", 0], ...Array(7).fill(["drawer", 1]), ["drawer", 2],
  ["goto", "engine"], ["hotspot", "fusebox"], ["hotspot", "cranksocket"], ["hotspot", "valve-red"]]) act(order, a, arg);
ok("oiled via valve click", order.oiled);
act(order, "valve", "red"); ok("valve order enforced", order.valves.length === 0);
act(order, "valve", "green"); act(order, "valve", "red");
ok("valve order step 2 enforced", order.valves.length === 1);

const tide = newGame(1); tick(tide, 601);
ok("drowned ending at limit", tide.lost && tide.ending === "drowned");
const drain = solve(false); drain.tide = 0.6; tick(drain, 2);
ok("water drains when won", drain.tide < 0.6);

const a = solve(true), b = solve(true);
ok("deterministic solve", JSON.stringify([a.rings, a.inventory, a.cluesFound, a.ending, score(a)]) ===
   JSON.stringify([b.rings, b.inventory, b.cluesFound, b.ending, score(b)]));
const hint = newGame(1); act(hint, "hint"); ok("hint works", hint.hintsUsed === 1 && hint.message.includes("Hint"));

console.log(`sim-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
