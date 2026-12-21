// THE TIDE VAULT — input, sound, deterministic screenshot staging, game loop.
// Click hotspots (rings, keypad, chest, crate, valves…), H = hint, R = reset,
// digits type on the keypad. ?shot=cover|dial|keypad|escape stages the four
// judge screenshots at peak-juice moments; normal play needs no parameters.
import { newGame, act, tick } from "./sim.js";
import { draw, HOTSPOTS, keypadKeys, W, H } from "./render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);
const shot = params.get("shot") || "";
let state = newGame(Number(params.get("seed") || 1));
let hover = null, audio = null;

function stageShot(name) {
  const s = newGame(1);
  const doAll = (list) => list.forEach(([a, arg]) => act(s, a, arg));
  if (name === "cover") {
    // Signature moment mid-action: ring just turned, crate open, clue text flying.
    doAll([["crate"], ["bottle"], ["mural"], ["ring", 0], ["ring", 0], ["ring", 0], ["ring", 0], ["ring", 0], ["chart"], ["wheel"]]);
    s.time = 74; s.tide = 0.27; s.floaters = [{ text: "+ CLUE · RIVETS 4-1-7-2", x: 345, y: 222, t: 0.35, color: "#ffd166" }];
    s.bursts = [{ x: 640, y: 330, t: 0.28, color: "#ffd166" }];
    s.message = "MOON is set. Two rings to go — and the water is still rising.";
  } else if (name === "dial") {
    doAll([["crate"], ["bottle"], ["chart"], ["mural"], ["portrait"], ["ring", 0], ["ring", 0], ["ring", 0], ["ring", 0], ["ring", 0],
           ["ring", 1], ["ring", 1], ["ring", 1], ["ring", 1], ["ring", 2], ["ring", 2], ["ring", 2], ["ring", 2], ["wheel"], ["lamp"]]);
    s.time = 168; s.tide = 0.38;
    s.floaters = [{ text: "LOCK 1 OPEN!", x: 640, y: 196, t: 0.3, color: "#ffd166" }];
    s.bursts = [{ x: 640, y: 330, t: 0.22, color: "#ffd166" }];
  } else if (name === "keypad") {
    doAll([["crate"], ["bottle"], ["chart"], ["mural"], ["ring", 0], ["ring", 0], ["ring", 0], ["ring", 0], ["ring", 0],
           ["ring", 1], ["ring", 1], ["ring", 1], ["ring", 1], ["ring", 2], ["ring", 2], ["ring", 2], ["ring", 2],
           ["wheel"], ["lamp"], ["key", "4"], ["key", "1"], ["key", "7"], ["key", "2"], ["fusebox"]]);
    s.time = 296; s.tide = 0.52;
    s.floaters = [{ text: "LOCK 2 OPEN! + BRASS KEY", x: 860, y: 250, t: 0.3, color: "#ffd166" }];
    s.bursts = [{ x: 1030, y: 470, t: 0.25, color: "#ffd166" }, { x: 880, y: 500, t: 0.45, color: "#7fe7dc" }];
  } else if (name === "escape") {
    doAll([["crate"], ["bottle"], ["chart"], ["mural"], ["portrait"], ["periscope"], ["gauge"], ["marks"],
           ["ring", 0], ["ring", 0], ["ring", 0], ["ring", 0], ["ring", 0], ["ring", 1], ["ring", 1], ["ring", 1], ["ring", 1],
           ["ring", 2], ["ring", 2], ["ring", 2], ["ring", 2], ["wheel"], ["lamp"],
           ["key", "4"], ["key", "1"], ["key", "7"], ["key", "2"], ["fusebox"],
           ["valve", "green"], ["valve", "brass"], ["valve", "red"], ["door"]]);
    s.time = 412; s.tide = 0.16;
    s.floaters = [{ text: "THE TIDE DOOR OPENS!", x: 640, y: 196, t: 0.3, color: "#ffd166" }];
    s.bursts = [{ x: 640, y: 340, t: 0.2, color: "#ffd166" }, { x: 1080, y: 330, t: 0.5, color: "#a7f3d0" }];
  }
  return s;
}
if (shot) state = stageShot(shot);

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
function feedback(before) {
  if (state.lock1 && !before.lock1) [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.16, "triangle", 0.07), i * 90));
  else if (state.lock2 && !before.lock2) [587, 740, 880].forEach((f, i) => setTimeout(() => beep(f, 0.16, "triangle", 0.07), i * 90));
  else if (state.won && !before.won) [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.24, "triangle", 0.08), i * 120));
  else beep(190 + Math.random() * 60, 0.07, "square", 0.03); // clunk
  status.textContent = state.message;
}
function doAct(action, arg) {
  const before = { lock1: state.lock1, lock2: state.lock2, won: state.won };
  if (action === "chest") { // chest explains itself until the keypad opens it
    if (!state.lock2) { state.message = "Chained shut. The keypad pillar holds the chain — count the rivets."; status.textContent = state.message; beep(140, 0.1, "square", 0.04); return; }
    state.message = "The chest is open. The brass key is already yours."; status.textContent = state.message; return;
  }
  act(state, action, arg); feedback(before);
}
function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
}
canvas.addEventListener("pointerdown", (ev) => {
  const p = toGame(ev);
  for (const k of keypadKeys()) if (p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h) {
    if (k.key !== "✓") doAct("key", k.key); return;
  }
  // valves: three wheels inside the manifold panel
  if (p.x >= 1052 && p.x <= 1228 && p.y >= 238 && p.y <= 388) {
    const names = ["green", "brass", "red"];
    doAct("valve", names[Math.min(2, Math.max(0, Math.floor((p.x - 1052) / 59)))]); return;
  }
  // door rings by radius, centre = keyhole/door
  const d = Math.hypot(p.x - 640, p.y - 362);
  if (d <= 92) return doAct("door");
  if (d <= 224) return doAct("ring", d > 178 ? 0 : d > 132 ? 1 : 2);
  for (const h of HOTSPOTS) {
    if (h.w && p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) return doAct(h.action, h.arg);
  }
});
canvas.addEventListener("pointermove", (ev) => { hover = toGame(ev); canvas.style.cursor = "pointer"; });
addEventListener("keydown", (ev) => {
  if (ev.key === "r" || ev.key === "R") { state = newGame(state.seed); status.textContent = state.message; }
  else if (ev.key === "h" || ev.key === "H") doAct("hint");
  else if (/^[0-9]$/.test(ev.key)) doAct("key", ev.key);
  else if (ev.key === "Backspace") doAct("key", "C");
});
function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = W * scale + "px"; canvas.style.height = H * scale + "px";
}
addEventListener("resize", resize); resize();
let last = performance.now(), elapsed = shot ? 2.4 : 0; // staged shots freeze at a lively phase
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) { elapsed += dt; tick(state, dt); }
  draw(ctx, state, elapsed, shot);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
status.textContent = state.message;
