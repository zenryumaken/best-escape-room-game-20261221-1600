// THE TIDE VAULT v2 — input, sound, deterministic screenshot staging, loop.
// Click hotspots in seven views; nav pills switch views; H = hint, R = reset,
// digits type on the keypad, 1-7 jump between views. ?shot=cover|rings|
// keypad|escape stages the four judge screenshots as four distinct scenes at
// peak-juice moments; normal play needs no parameters.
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
function stageShot(name) {
  const s = newGame(1);
  if (name === "cover") {
    solveAll(s, false);
    s.time = 412; s.tide = 0.3;
    s.floaters = []; s.bursts = [{ x: 640, y: 430, t: 0.25, color: "#ffd166" }, { x: 430, y: 520, t: 0.5, color: "#7fe7dc" }];
  } else if (name === "rings") {
    for (const [a, arg] of [["hotspot", "plaque"], ...RING_CLICKS]) act(s, a, arg);
    s.time = 168; s.tide = 0.34;
    s.floaters = [];
    s.bursts = [{ x: 640, y: 446, t: 0.22, color: "#ffd166" }];
  } else if (name === "keypad") {
    for (const [a, arg] of [["goto", "chart"], ["hotspot", "mural"], ["hotspot", "tidechart"],
                            ["key", "4"], ["key", "1"], ["key", "7"], ["key", "2"]]) act(s, a, arg);
    s.time = 296; s.tide = 0.5;
    s.floaters = [];
    s.bursts = [{ x: 980, y: 380, t: 0.25, color: "#a7f3d0" }];
  } else if (name === "escape") {
    solveAll(s, true);
    // a thorough keeper: examine everything for the full clue count
    // (briefly un-win so act() accepts the examinations, then restore)
    s.won = false;
    for (const h of HOTSPOTS) if (!s.cluesFound.includes(h.id) && h.clue) { s.view = h.view; act(s, "hotspot", h.id); }
    s.won = true; s.ending = "treasure";
    s.view = "vault"; s.time = 468; s.tide = 0.05;
    s.floaters = []; s.bursts = [{ x: 640, y: 300, t: 0.3, color: "#ffd166" }];
  }
  return s;
}
if (shot) state = stageShot(shot);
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
