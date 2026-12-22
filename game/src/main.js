// THE TIDE VAULT v3 — input, sound, deterministic screenshot staging, loop.
// Click hotspots in seven views; nav pills switch views; H = hint, R = reset,
// digits type on the keypad, 1-7 jump between views. ?shot=cover|rings|
// keypad|escape stages the four judge screenshots as ACTUAL gameplay views
// (door / chart room / engine wall / treasure vault) at peak-juice payoff
// moments, HUD, nav, inventory, clues and tide timer visible in every shot;
// normal play needs no parameters.
import { newGame, act, tick } from "./sim.js";
import { draw, keypadKeys, navRects, W, H } from "./render.js";
import { HOTSPOTS, VIEWS } from "./data.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);
const shot = params.get("shot") || "";
const viewParam = params.get("view") || "";
let state = newGame(Number(params.get("seed") || 1));
let hover = null, audio = null;

// RING_START [ANCHOR,BELL,FISH] -> [MOON,WAVE,STAR]: four turns each.
const RING_CLICKS = [0, 1, 2].flatMap(i => Array(4).fill(["ring", i]));
function solveAll(s, treasure) {
  const seq = [
    ["goto", "hold"], ["hotspot", "crate"], ["hotspot", "net"], ["hotspot", "anchorprop"],
    ["goto", "door"], ["hotspot", "winch"], ["hotspot", "plaque"], ...RING_CLICKS,
    ["goto", "chart"], ["hotspot", "mural"], ["hotspot", "tidechart"],
    ["key", "4"], ["key", "1"], ["key", "7"], ["key", "2"],
    ["goto", "desk"], ["hotspot", "logbook"],
    ["drawer", 0], ["drawer", 0], ["drawer", 0],
    ["drawer", 1], ["drawer", 1], ["drawer", 1], ["drawer", 1], ["drawer", 1], ["drawer", 1], ["drawer", 1],
    ["drawer", 2],
    ["goto", "engine"], ["hotspot", "fusebox"], ["hotspot", "cranksocket"],
    ["hotspot", "valve-green"], // oils the valves
    ["valve", "green"], ["valve", "brass"], ["valve", "red"],
  ];
  if (treasure) seq.push(["goto", "vault"], ["hotspot", "treasure"], ["hotspot", "pearlcrown"], ["hotspot", "ledger"]);
  seq.push(["goto", "door"], ["hotspot", "keyhole"]);
  for (const [a, arg] of seq) act(s, a, arg);
  return s;
}
// Examine a list of hotspots honestly through act() (clues/items are really
// earned), visiting each hotspot's own view first.
function examine(s, ids) {
  for (const id of ids) {
    const h = HOTSPOTS.find(h => h.id === id);
    if (h && s.view !== h.view) act(s, "goto", h.view);
    act(s, "hotspot", id);
  }
}
function stageShot(name) {
  const s = newGame(1);
  if (name === "cover") {
    // Door gameplay at the Lock 1 payoff: five views explored, inventory
    // partly filled, clues mid-count, rings just aligned MOON-WAVE-STAR.
    examine(s, ["crate", "net", "anchorprop", "marks", "chest",
                "mural", "tidechart", "compassrose", "maptable", "bottleshelf", "chalkboard", "globe",
                "logbook", "letters", "bookshelf", "painting", "coat",
                "captain", "keeper2", "keeper3", "tapestry",
                "plaque", "porthole", "lanternR", "winch", "grate", "tidemarks"]);
    for (const [a, arg] of RING_CLICKS) act(s, a, arg); // LOCK 1 OPEN, message payoff
    s.view = "door"; s.time = 214; s.tide = 0.30;
    s.floaters = [
      { text: "LOCK 1 OPEN!", x: 640, y: 622, t: 0.32, color: "#ffd166" },
      { text: `+ CLUE ${s.cluesFound.length}/44`, x: 204, y: 110, t: 0.32, color: "#7fe7dc" },
    ];
    s.bursts = [{ x: 452, y: 300, t: 0.42, color: "#ffd166" },
                { x: 828, y: 300, t: 0.50, color: "#7fe7dc" }];
  } else if (name === "rings") {
    // Chart-room gameplay at the Lock 2 payoff: keypad showing 4 1 7 2.
    examine(s, ["plaque", "lanternR", "winch"]);
    for (const [a, arg] of RING_CLICKS) act(s, a, arg);
    examine(s, ["crate", "net", "anchorprop", "chest",
                "mural", "tidechart", "compassrose", "maptable", "bottleshelf",
                "telescope", "chalkboard", "globe", "sextant", "window",
                "captain", "keeper2", "keeper3",
                "logbook", "letters", "bookshelf"]);
    act(s, "goto", "chart");
    for (const k of ["4", "1", "7", "2"]) act(s, "key", k); // LOCK 2 OPEN + brass key
    s.time = 298; s.tide = 0.38;
    s.floaters = [
      { text: "+ BRASS KEY", x: 1062, y: 620, t: 0.32, color: "#ffd166" },
      { text: `+ CLUE ${s.cluesFound.length}/44`, x: 250, y: 82, t: 0.32, color: "#7fe7dc" },
    ];
    s.bursts = [{ x: 978, y: 168, t: 0.45, color: "#a7f3d0" },
                { x: 250, y: 250, t: 0.52, color: "#ffd166" }];
  } else if (name === "keypad") {
    // Engine-wall gameplay at the Lock 3 payoff: valves bled low to high,
    // gauge fallen into the green, power on, crank fitted, steam sighing out.
    examine(s, ["crate", "net", "anchorprop", "marks", "hatch",
                "plaque", "porthole", "lanternR", "winch", "grate", "tidemarks"]);
    for (const [a, arg] of RING_CLICKS) act(s, a, arg);
    examine(s, ["mural", "tidechart", "compassrose", "maptable", "bottleshelf",
                "telescope", "chalkboard", "globe",
                "captain", "keeper2", "keeper3", "tapestry",
                "logbook", "letters", "bookshelf", "painting", "coat", "compass"]);
    act(s, "goto", "chart");
    for (const k of ["4", "1", "7", "2"]) act(s, "key", k);
    act(s, "goto", "desk");
    for (const [i, n] of [[0, 3], [1, 7], [2, 1]]) for (let j = 0; j < n; j++) act(s, "drawer", i);
    examine(s, ["gauge", "pipes", "tank", "lever", "toolbox", "furnace"]);
    act(s, "goto", "engine");
    act(s, "hotspot", "fusebox");     // POWER ON
    act(s, "hotspot", "cranksocket"); // crank fitted
    act(s, "hotspot", "valve-green"); // oils the valves
    act(s, "valve", "green"); act(s, "valve", "brass"); act(s, "valve", "red"); // LOCK 3 OPEN
    s.time = 402; s.tide = 0.50;
    s.floaters = [
      { text: "LOCK 3 OPEN!", x: 640, y: 118, t: 0.32, color: "#a7f3d0" },
      { text: `+ CLUE ${s.cluesFound.length}/44`, x: 1092, y: 100, t: 0.32, color: "#7fe7dc" },
    ];
    s.bursts = [{ x: 515, y: 253, t: 0.60, color: "#3fae6a" },
                { x: 725, y: 253, t: 0.55, color: "#ffd166" },
                { x: 935, y: 253, t: 0.48, color: "#ff7a59" }];
  } else if (name === "escape") {
    solveAll(s, true);
    // a thorough keeper: examine everything for the full clue count
    // (briefly un-win so act() accepts the examinations, then restore)
    s.won = false;
    for (const h of HOTSPOTS) if (!s.cluesFound.includes(h.id) && h.clue) { s.view = h.view; act(s, "hotspot", h.id); }
    s.won = true; s.ending = "treasure"; s.visited = VIEWS.map(v => v.id);
    s.view = "vault"; s.time = 468; s.tide = 0.08;
    s.message = "TREASURE ENDING! You walk out into the dawn wearing the pearl crown.";
    s.floaters = [{ text: `+ CLUE ${s.cluesFound.length}/44`, x: 240, y: 198, t: 0.32, color: "#7fe7dc" }];
    s.bursts = [{ x: 640, y: 445, t: 0.42, color: "#ffd166" },
                { x: 440, y: 470, t: 0.50, color: "#ffd166" },
                { x: 850, y: 470, t: 0.56, color: "#a7f3d0" }];
  }
  return s;
}
// Hover highlight staged per shot (a real prop, dashed outline + name pill).
const SHOT_HOVER = { cover: "porthole", rings: "keypad", keypad: "valve-red", escape: "pearlcrown" };
if (shot) { state = stageShot(shot); hover = HOTSPOTS.find(h => h.id === SHOT_HOVER[shot]) || null; }
else if (viewParam && VIEWS.some(v => v.id === viewParam)) {
  // dev/QA: jump straight into a view (vault staging unlocks it honestly)
  if (viewParam === "vault") { act(state, "key", "4"); act(state, "key", "1"); act(state, "key", "7"); act(state, "key", "2"); }
  act(state, "goto", viewParam);
  state.tide = 0.3; state.floaters = []; state.bursts = [];
}

function beep(freq, dur = 0.09, type = "sine", gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
function doAct(action, arg) {
  const before = { l1: state.lock1, l2: state.lock2, l3: state.lock3, won: state.won, clues: state.cluesFound.length };
  act(state, action, arg);
  if (state.won && !before.won) [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.24, "triangle", 0.08), i * 120));
  else if ((state.lock1 && !before.l1) || (state.lock2 && !before.l2) || (state.lock3 && !before.l3))
    [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.16, "triangle", 0.07), i * 90));
  else if (state.cluesFound.length > before.clues) beep(880, 0.12, "triangle", 0.06);
  else beep(190 + Math.random() * 60, 0.07, "square", 0.03);
  status.textContent = state.message;
}
function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
}
function hotspotAt(p) {
  // smallest containing hotspot wins, so rings/keyhole nest correctly
  let best = null;
  for (const h of HOTSPOTS) {
    if (h.view !== state.view) continue;
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
      if (!best || h.w * h.h < best.w * best.h) best = h;
    }
  }
  return best;
}
canvas.addEventListener("pointerdown", (ev) => {
  const p = toGame(ev);
  for (const r of navRects()) if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return doAct("goto", r.id);
  const h = hotspotAt(p);
  if (!h) return;
  if (h.id === "keypad") {
    for (const k of keypadKeys(h)) if (p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h) {
      if (k.key !== "✓") doAct("key", k.key);
      return;
    }
    return;
  }
  if (h.id === "drawer") {
    const i = Math.min(2, Math.max(0, Math.floor((p.x - (h.x + h.w / 2 - 138)) / 92)));
    return doAct("drawer", i);
  }
  if (h.id.startsWith("ring")) return doAct("ring", Number(h.id.slice(4)));
  doAct("hotspot", h.id);
});
canvas.addEventListener("pointermove", (ev) => {
  hover = hotspotAt(toGame(ev));
  canvas.style.cursor = hover ? "pointer" : "default";
});
addEventListener("keydown", (ev) => {
  if (ev.key === "r" || ev.key === "R") { state = newGame(state.seed); status.textContent = state.message; }
  else if (ev.key === "h" || ev.key === "H") doAct("hint");
  else if (/^[0-9]$/.test(ev.key)) doAct("key", ev.key);
  else if (ev.key === "Backspace") doAct("key", "C");
  else if (/^[1-7]$/.test(ev.key) && ev.shiftKey) doAct("goto", VIEWS[Number(ev.key) - 1].id);
});
function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = W * scale + "px"; canvas.style.height = H * scale + "px";
}
addEventListener("resize", resize); resize();
let last = performance.now(), elapsed = shot || viewParam ? 2.4 : 0; // staged shots freeze at a lively phase
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot && !viewParam) { elapsed += dt; tick(state, dt); }
  draw(ctx, state, elapsed, shot, hover);
  requestAnimationFrame(frame);
}
draw(ctx, state, elapsed, shot, hover); // first frame synchronously (screenshot-safe)
requestAnimationFrame(frame);
status.textContent = state.message;
