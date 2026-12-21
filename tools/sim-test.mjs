// THE TIDE VAULT autotest: depth counts, full solve, wrong paths, determinism.
import { newGame, act, tick, score } from "../game/src/sim.js";
import { CLUES, ITEMS, LOCKS } from "../game/src/data.js";
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : (fail++, console.log("FAIL", name)); };

ok("3 locks", LOCKS.length === 3);
ok("14 clues", CLUES.length === 14);
ok("8 items", ITEMS.length === 8);

function solve() {
  const s = newGame(7);
  const seq = [["crate"],["bottle"],["chart"],["mural"],["portrait"],["periscope"],["gauge"],["marks"],["wheel"],["lamp"],
    ["ring",0],["ring",0],["ring",0],["ring",0],["ring",0],["ring",1],["ring",1],["ring",1],["ring",1],["ring",2],["ring",2],["ring",2],["ring",2],
    ["key","4"],["key","1"],["key","7"],["key","2"],["fusebox"],
    ["valve","green"],["valve","brass"],["valve","red"],["door"]];
  for (const [a, arg] of seq) act(s, a, arg);
  return s;
}
const s = solve();
ok("lock1 open", s.lock1); ok("lock2 open", s.lock2); ok("lock3 open", s.lock3);
ok("won", s.won); ok("power on", s.power); ok("3 valves", s.valves.length === 3);
ok("key in inventory", s.inventory.includes("key"));
ok("fuse in inventory", s.inventory.includes("fuse"));
ok("most clues found", s.cluesFound.length >= 12);
ok("score high", score(s) > 4000);

const wrong = newGame(1);
act(wrong, "key", "9"); act(wrong, "key", "9"); act(wrong, "key", "9"); act(wrong, "key", "9");
ok("wrong code rejected", !wrong.lock2 && wrong.keypadWrong === 1);
act(wrong, "door"); ok("door shut before locks", !wrong.won);
act(wrong, "valve", "red"); ok("valve needs power", wrong.valves.length === 0);
act(wrong, "fusebox"); ok("fusebox needs fuse", !wrong.power);

const order = newGame(1);
act(order, "crate"); act(order, "wheel"); act(order, "fusebox"); act(order, "valve", "red");
ok("valve order enforced", order.valves.length === 0);
act(order, "valve", "green"); act(order, "valve", "red");
ok("valve order step 2 enforced", order.valves.length === 1);

const tide = newGame(1); tick(tide, 601);
ok("tide loses at limit", tide.lost);
const drain = solve(); const before = drain.tide; drain.tide = 0.6; tick(drain, 2);
ok("water drains when won", drain.tide < 0.6 && before >= 0);

const a = solve(), b = solve();
ok("deterministic solve", JSON.stringify([a.rings, a.inventory, a.cluesFound, score(a)]) ===
   JSON.stringify([b.rings, b.inventory, b.cluesFound, score(b)]));
const hint = newGame(1); act(hint, "hint"); ok("hint works", hint.hintsUsed === 1 && hint.message.includes("Hint"));

console.log(`sim-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
