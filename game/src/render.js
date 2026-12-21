// THE TIDE VAULT — painted procedural room. One frame, one dominant tide door,
// ankle-deep reflective water filling the lower third, thin HUD + inventory strips.
// Parallax: back wall / mid props / foreground water + floating debris. Peak-juice
// moments (bursts, floating clue text, steam) are drawn so stills read alive.
import { TITLE, TAGLINE, LOCKS, CLUES, ITEMS, RING_SYMBOLS } from "./data.js";
import { score } from "./sim.js";

export const W = 1280, H = 800;
const DOOR = { x: 640, y: 362, r: 224 };
export const HOTSPOTS = [
  { id: "ring0", action: "ring", arg: 0, x: 640, y: 385, r: 238, ring: 0 },
  { id: "ring1", action: "ring", arg: 1, x: 640, y: 385, r: 188, ring: 1 },
  { id: "ring2", action: "ring", arg: 2, x: 640, y: 385, r: 140, ring: 2 },
  { id: "door", action: "door", x: 640, y: 385, r: 92 },
  { id: "mural", action: "mural", x: 70, y: 268, w: 282, h: 205 },
  { id: "portrait", action: "portrait", x: 96, y: 84, w: 132, h: 158 },
  { id: "chart", action: "chart", x: 1046, y: 84, w: 164, h: 128 },
  { id: "periscope", action: "periscope", x: 838, y: 120, w: 74, h: 210 },
  { id: "gauge", action: "gauge", x: 836, y: 340, w: 86, h: 86 },
  { id: "fusebox", action: "fusebox", x: 830, y: 452, w: 96, h: 118 },
  { id: "valves", action: "valve", x: 1052, y: 238, w: 176, h: 150 },
  { id: "chest", action: "chest", x: 1036, y: 478, w: 196, h: 132 },
  { id: "crate", action: "crate", x: 168, y: 588, w: 168, h: 92 },
  { id: "bottle", action: "bottle", x: 392, y: 628, w: 84, h: 62 },
  { id: "wheel", action: "wheel", x: 792, y: 596, w: 130, h: 92 },
  { id: "lamp", action: "lamp", x: 460, y: 606, w: 76, h: 92 },
  { id: "marks", action: "marks", x: 44, y: 452, w: 92, h: 150 },
];
// keypad keys are their own hotspots (pillar at right of the door)
export const KEYPAD = { x: 938, y: 300, w: 92, h: 238 };
export function keypadKeys() {
  const keys = ["1","2","3","4","5","6","7","8","9","C","0","✓"], out = [];
  keys.forEach((k, i) => out.push({ key: k, x: KEYPAD.x + 10 + (i % 3) * 26, y: KEYPAD.y + 74 + Math.floor(i / 3) * 38, w: 22, h: 32 }));
  return out;
}

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [o, col] of stops) g.addColorStop(o, col); return g; }
function label(c, text, x, y, accent = "#ffd166") {
  c.font = "800 17px system-ui, sans-serif"; const w = c.measureText(text).width + 22;
  rr(c, x - w / 2, y - 15, w, 30, 15); c.fillStyle = "rgba(6,24,32,.88)"; c.fill();
  c.strokeStyle = accent; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = "#fff7e0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, x, y + 1);
}
function symbol(c, name, x, y, s, color) {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = Math.max(2.4, s * 0.14); c.lineCap = "round";
  if (name === "MOON") { c.beginPath(); c.arc(0, 0, s, Math.PI * 0.35, Math.PI * 1.65); c.arc(s * 0.45, 0, s * 0.8, Math.PI * 1.5, Math.PI * 0.5, true); c.closePath(); c.fill(); }
  else if (name === "WAVE") { for (const dy of [-0.45, 0.25]) { c.beginPath(); for (let i = -2; i <= 2; i++) c.arc(i * s * 0.55, dy * s, s * 0.32, Math.PI, 0, i % 2 === 0); c.stroke(); } }
  else if (name === "STAR") { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.45 : s, a = -Math.PI / 2 + i * Math.PI / 5; c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
  else if (name === "SHELL") { c.beginPath(); c.arc(0, s * 0.5, s, Math.PI, 0); c.closePath(); c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(0, s * 0.5); c.lineTo(i * s * 0.42, -s * 0.62); c.stroke(); } }
  else if (name === "ANCHOR") { c.beginPath(); c.arc(0, -s * 0.7, s * 0.3, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, -s * 0.4); c.lineTo(0, s * 0.8); c.moveTo(-s * 0.6, -s * 0.1); c.lineTo(s * 0.6, -s * 0.1); c.moveTo(-s * 0.85, s * 0.25); c.quadraticCurveTo(-s * 0.8, s * 0.95, 0, s * 0.85); c.quadraticCurveTo(s * 0.8, s * 0.95, s * 0.85, s * 0.25); c.stroke(); }
  else if (name === "BELL") { c.beginPath(); c.moveTo(-s * 0.75, s * 0.55); c.quadraticCurveTo(-s * 0.55, -s * 0.7, 0, -s * 0.75); c.quadraticCurveTo(s * 0.55, -s * 0.7, s * 0.75, s * 0.55); c.closePath(); c.fill(); c.beginPath(); c.arc(0, s * 0.8, s * 0.22, 0, 7); c.fill(); }
  else if (name === "FISH") { c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(-s * 0.2, -s * 0.75, s * 0.55, 0); c.quadraticCurveTo(-s * 0.2, s * 0.75, -s, 0); c.moveTo(s * 0.55, 0); c.lineTo(s, -s * 0.6); c.lineTo(s, s * 0.6); c.closePath(); c.fill(); }
  else { c.beginPath(); c.arc(-s * 0.45, 0, s * 0.48, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(s, 0); c.moveTo(s * 0.65, 0); c.lineTo(s * 0.65, s * 0.45); c.moveTo(s, 0); c.lineTo(s, s * 0.55); c.stroke(); }
  c.restore();
}

function drawRoom(c, s, t) {
  // back wall with painted depth: teal stone, vignette, riveted iron bands
  c.fillStyle = grad(c, 0, 54, 0, 728, [[0, "#175263"], [0.55, "#0e3a49"], [1, "#082631"]]); c.fillRect(0, 54, W, 674);
  for (let y = 110; y < 620; y += 86) { c.strokeStyle = "rgba(255,255,255,.055)"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (let x = 60; x < W; x += 150) { c.strokeStyle = "rgba(0,0,0,.16)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 54); c.lineTo(x - 26, 640); c.stroke(); }
  // side walls (perspective trapezoids, darker)
  c.fillStyle = grad(c, 0, 0, 210, 0, [[0, "#061a23"], [1, "rgba(6,26,35,0)"]]);
  c.beginPath(); c.moveTo(0, 54); c.lineTo(215, 120); c.lineTo(215, 640); c.lineTo(0, 728); c.closePath(); c.fill();
  c.fillStyle = grad(c, W, 0, W - 210, 0, [[0, "#061a23"], [1, "rgba(6,26,35,0)"]]);
  c.beginPath(); c.moveTo(W, 54); c.lineTo(W - 215, 120); c.lineTo(W - 215, 640); c.lineTo(W, 728); c.closePath(); c.fill();
  // ceiling pipes + drips
  c.fillStyle = "#0a2e3c"; c.fillRect(0, 54, W, 34);
  for (const px of [150, 420, 860, 1130]) {
    c.fillStyle = "#8a5a2b"; c.fillRect(px, 54, 26, 92);
    c.fillStyle = "#c98a3d"; c.fillRect(px + 3, 54, 7, 92);
    const dy = 150 + ((t * 55 + px) % 130);
    c.fillStyle = "rgba(160,235,255,.85)"; c.beginPath(); c.ellipse(px + 13, dy, 3.4, 6, 0, 0, 7); c.fill();
  }
  // light shaft from a ceiling grate onto the door
  const shaft = grad(c, 640, 60, 640, 560, [[0, "rgba(255,230,160,.34)"], [1, "rgba(255,230,160,0)"]]);
  c.fillStyle = shaft; c.beginPath(); c.moveTo(545, 60); c.lineTo(735, 60); c.lineTo(900, 600); c.lineTo(380, 600); c.closePath(); c.fill();
  // dust motes in the shaft
  c.fillStyle = "rgba(255,240,200,.75)";
  for (let i = 0; i < 42; i++) { const x = 470 + ((i * 137 + t * 9) % 340), y = 90 + ((i * 89 + t * 14) % 430); c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill(); }
  // floor stones under the water
  c.fillStyle = grad(c, 0, 580, 0, 728, [[0, "#0d3542"], [1, "#05161e"]]); c.fillRect(0, 580, W, 148);
  for (let x = -40; x < W; x += 128) { c.strokeStyle = "rgba(127,231,220,.14)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 728); c.lineTo(x + 90, 584); c.stroke(); }
}

function drawDoor(c, s, t) {
  const { x, y, r } = DOOR;
  // glow halo so the door pops as the single dominant focus
  const halo = c.createRadialGradient(x, y, r * 0.4, x, y, r * 1.55);
  halo.addColorStop(0, s.won ? "rgba(255,209,102,.55)" : "rgba(255,190,90,.34)"); halo.addColorStop(1, "rgba(255,190,90,0)");
  c.fillStyle = halo; c.fillRect(x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
  // stone arch + rivets
  c.beginPath(); c.arc(x, y, r + 34, 0, 7); c.fillStyle = "#123f4e"; c.fill();
  c.lineWidth = 6; c.strokeStyle = "#2b7285"; c.stroke();
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; c.beginPath(); c.arc(x + Math.cos(a) * (r + 18), y + Math.sin(a) * (r + 18), 6, 0, 7); c.fillStyle = "#d9a24a"; c.fill(); }
  // door body: brushed brass-teal
  c.beginPath(); c.arc(x, y, r, 0, 7);
  c.fillStyle = grad(c, x - r, y - r, x + r, y + r, [[0, "#2e7d8c"], [0.45, "#175263"], [1, "#0a2e3c"]]); c.fill();
  c.lineWidth = 10; c.strokeStyle = "#c98a3d"; c.stroke();
  // three rotating rings with symbols; solution symbols glow at the top marker
  const radii = [r - 34, r - 84, r - 132];
  radii.forEach((rad, ring) => {
    c.beginPath(); c.arc(x, y, rad, 0, 7); c.lineWidth = 42;
    c.strokeStyle = s.lock1 ? "#3f9d8f" : ["#8a5a2b", "#a56f33", "#c98a3d"][ring]; c.stroke();
    c.beginPath(); c.arc(x, y, rad, 0, 7); c.lineWidth = 42; c.strokeStyle = "rgba(255,255,255,.10)";
    c.setLineDash([4, 26]); c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const idx = (s.rings[ring] + i) % 8, a = -Math.PI / 2 + i * Math.PI / 4;
      const sx = x + Math.cos(a) * rad, sy = y + Math.sin(a) * rad;
      const atTop = i === 0, correct = atTop && idx === [0, 1, 2][ring];
      if (atTop) { c.beginPath(); c.arc(sx, sy, 27, 0, 7); c.fillStyle = correct ? "#ffd166" : "rgba(6,24,32,.85)"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#ffd166"; c.stroke(); }
      symbol(c, RING_SYMBOLS[idx], sx, sy, atTop ? 17 : 14, atTop ? (correct ? "#5b3a08" : "#ffe9b0") : "rgba(255,240,210,.82)");
    }
  });
  // top marker arrow
  c.fillStyle = "#ffd166"; c.beginPath(); c.moveTo(x - 18, y - r - 2); c.lineTo(x + 18, y - r - 2); c.lineTo(x, y - r + 26); c.closePath(); c.fill();
  // porthole heart: sea + light, or open doorway with dawn shaft when won
  c.beginPath(); c.arc(x, y, 88, 0, 7);
  c.fillStyle = s.won ? grad(c, x, y - 88, x, y + 88, [[0, "#fff3c4"], [0.6, "#ffd166"], [1, "#7fe7dc"]])
                      : grad(c, x, y - 88, x, y + 88, [[0, "#9fe8ff"], [0.55, "#2e8fa8"], [1, "#0e4a5e"]]);
  c.fill(); c.lineWidth = 9; c.strokeStyle = "#e8b45a"; c.stroke();
  if (!s.won) { // waves + a fish silhouette pressing on the glass
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 4;
    for (const dy of [-26, 6, 38]) { c.beginPath(); for (let i = -2; i <= 2; i++) c.arc(x + i * 34, y + dy, 17, Math.PI, 0, i % 2 === 0); c.stroke(); }
    symbol(c, "FISH", x + Math.sin(t * 0.9) * 26, y - 34, 22, "rgba(6,40,54,.75)");
  } else {
    c.fillStyle = "#5b3a08"; c.font = "900 30px system-ui"; c.textAlign = "center";
    c.fillText("ESCAPED!", x, y - 6);
    c.font = "800 17px system-ui"; c.fillText("the water rushes out", x, y + 24);
  }
  // keyhole escutcheon
  c.beginPath(); c.arc(x, y + 112, 21, 0, 7); c.fillStyle = s.lock3 ? "#ffd166" : "#0a2e3c"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#e8b45a"; c.stroke();
  symbol(c, "KEY", x, y + 112, 12, s.lock3 ? "#5b3a08" : "#ffd166");
  label(c, s.lock1 ? "TIDE RINGS · OPEN ✓" : "TIDE RINGS — click to turn", x, y + r + 52, s.lock1 ? "#a7f3d0" : "#ffd166");
}

function drawProps(c, s, t) {
  const bob = Math.sin(t * 1.7) * 4;
  // portrait (eyes follow) top-left
  rr(c, 96, 84, 132, 158, 8); c.fillStyle = "#5b3a1a"; c.fill(); c.lineWidth = 5; c.strokeStyle = "#d9a24a"; c.stroke();
  rr(c, 108, 96, 108, 134, 6); c.fillStyle = grad(c, 108, 96, 108, 230, [[0, "#274b5e"], [1, "#101f2c"]]); c.fill();
  c.beginPath(); c.arc(162, 150, 34, 0, 7); c.fillStyle = "#e8c39a"; c.fill();
  c.fillStyle = "#12303f"; c.beginPath(); c.arc(162, 128, 36, Math.PI, 0); c.fill(); c.fillRect(118, 122, 88, 12); // captain hat
  c.fillStyle = "#ffd166"; c.fillRect(150, 108, 24, 8);
  for (const ex of [148, 176]) { c.beginPath(); c.arc(ex, 152, 7, 0, 7); c.fillStyle = "#fff"; c.fill();
    c.beginPath(); c.arc(ex + Math.sin(t * 0.7) * 2.6, 152, 3.4, 0, 7); c.fillStyle = "#10222e"; c.fill(); }
  c.strokeStyle = "#8a4a2b"; c.lineWidth = 4; c.beginPath(); c.arc(162, 172, 15, 0.25, Math.PI - 0.25); c.stroke();
  label(c, "CAPTAIN", 162, 258);
  // rivet constellation mural — the keypad clue hidden in plain sight (4-1-7-2)
  rr(c, 70, 268, 282, 205, 10); c.fillStyle = grad(c, 70, 268, 70, 473, [[0, "#14424f"], [1, "#0a2b38"]]); c.fill();
  c.lineWidth = 4; c.strokeStyle = "#2b7285"; c.stroke();
  c.fillStyle = "#ffe9b0"; c.font = "900 19px system-ui"; c.textAlign = "center";
  c.fillText("RIVET CONSTELLATION", 211, 294);
  const clusters = [4, 1, 7, 2];
  clusters.forEach((n, ci) => {
    const cx = 112 + ci * 66;
    c.strokeStyle = "rgba(255,209,102,.4)"; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < n; i++) { const px = cx + Math.cos(i * 2.4) * 20, py = 368 + Math.sin(i * 2.4) * 44; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
    for (let i = 0; i < n; i++) { const px = cx + Math.cos(i * 2.4) * 20, py = 368 + Math.sin(i * 2.4) * 44;
      const g = c.createRadialGradient(px, py, 0, px, py, 13); g.addColorStop(0, "rgba(255,220,130,.95)"); g.addColorStop(1, "rgba(255,220,130,0)");
      c.fillStyle = g; c.beginPath(); c.arc(px, py, 13, 0, 7); c.fill();
      c.beginPath(); c.arc(px, py, 5, 0, 7); c.fillStyle = "#ffd166"; c.fill(); }
    c.fillStyle = "#fff7e0"; c.font = "900 30px system-ui"; c.fillText(String(n), cx, 452);
  });
  label(c, "CLUE IN PLAIN SIGHT", 211, 492);
  // waterline marks
  c.fillStyle = "rgba(255,247,224,.92)"; c.font = "900 17px system-ui"; c.textAlign = "left";
  [["WAIST", 512], ["KNEE", 572], ["ANKLE", 632]].forEach(([txt, y]) => {
    c.strokeStyle = "#ffd166"; c.lineWidth = 3; c.beginPath(); c.moveTo(44, y); c.lineTo(88, y); c.stroke(); c.fillText(txt, 44, y - 10);
  });
  // tide chart top-right
  rr(c, 1046, 84, 164, 128, 8); c.fillStyle = "#f3e5c3"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#8a5a2b"; c.stroke();
  c.fillStyle = "#5b3a08"; c.font = "900 18px system-ui"; c.textAlign = "center"; c.fillText("TIDE CHART", 1128, 108);
  ["MOON", "WAVE", "STAR"].forEach((n, i) => { symbol(c, n, 1082 + i * 46, 142, 15, "#8a5a2b");
    c.strokeStyle = "#c0392b"; c.lineWidth = 3; c.beginPath(); c.arc(1082 + i * 46, 142, 23, 0, 7); c.stroke(); });
  c.font = "800 15px system-ui"; c.fillText("in this order →", 1128, 192);
  // periscope
  c.fillStyle = "#8a5a2b"; c.fillRect(866, 150, 20, 180); c.fillStyle = "#c98a3d"; c.fillRect(870, 150, 6, 180);
  rr(c, 838, 120, 74, 34, 10); c.fillStyle = "#a56f33"; c.fill();
  c.beginPath(); c.arc(852, 137, 11, 0, 7); c.fillStyle = "#9fe8ff"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#5b3a08"; c.stroke();
  
  // pressure gauge
  c.beginPath(); c.arc(879, 383, 40, 0, 7); c.fillStyle = "#f3e5c3"; c.fill(); c.lineWidth = 6; c.strokeStyle = "#c98a3d"; c.stroke();
  c.strokeStyle = "#c0392b"; c.lineWidth = 9; c.beginPath(); c.arc(879, 383, 30, -0.5, 0.9); c.stroke();
  const na = s.valves.length >= 3 ? 2.4 : -0.1 + s.valves.length * 0.55;
  c.strokeStyle = "#10222e"; c.lineWidth = 5; c.beginPath(); c.moveTo(879, 383); c.lineTo(879 + Math.cos(na) * 28, 383 + Math.sin(na) * 28); c.stroke();
  c.fillStyle = "#5b3a08"; c.font = "900 13px system-ui"; c.textAlign = "center"; c.fillText("PRESSURE", 879, 414);
  // fuse box
  rr(c, 830, 452, 96, 118, 8); c.fillStyle = s.power ? "#1d5c4d" : "#37424c"; c.fill();
  c.lineWidth = 4; c.strokeStyle = s.power ? "#a7f3d0" : "#8a97a3"; c.stroke();
  c.fillStyle = "#ffd166"; c.font = "900 24px system-ui"; c.fillText("⚡", 878, 492);
  rr(c, 856, 508, 44, 18, 5); c.fillStyle = s.power ? "#a7f3d0" : "#10161c"; c.fill();
  c.fillStyle = "#fff7e0"; c.font = "800 14px system-ui"; c.fillText(s.power ? "POWER ON" : "NO FUSE", 878, 552);
  // keypad pillar
  rr(c, KEYPAD.x, KEYPAD.y, KEYPAD.w, KEYPAD.h, 12); c.fillStyle = grad(c, KEYPAD.x, KEYPAD.y, KEYPAD.x, KEYPAD.y + KEYPAD.h, [[0, "#274b5e"], [1, "#10222e"]]); c.fill();
  c.lineWidth = 4; c.strokeStyle = s.lock2 ? "#a7f3d0" : "#ffd166"; c.stroke();
  c.fillStyle = "#ffe9b0"; c.font = "900 16px system-ui"; c.fillText("KEYPAD", KEYPAD.x + 46, KEYPAD.y + 24);
  rr(c, KEYPAD.x + 10, KEYPAD.y + 36, 72, 30, 6); c.fillStyle = s.lock2 ? "#14532d" : "#0a2e3c"; c.fill();
  c.fillStyle = s.lock2 ? "#a7f3d0" : "#7fe7dc"; c.font = "900 22px ui-monospace, monospace";
  c.fillText(s.lock2 ? "4172 ✓" : (s.keypad || "····").padEnd(4, "·"), KEYPAD.x + 46, KEYPAD.y + 58);
  for (const k of keypadKeys()) {
    rr(c, k.x, k.y, k.w, k.h, 6); c.fillStyle = "#f3e5c3"; c.fill();
    c.fillStyle = "#5b3a08"; c.font = "900 16px system-ui"; c.fillText(k.key, k.x + 11, k.y + 21);
  }
  
  // pipe-organ valves
  rr(c, 1052, 238, 176, 150, 10); c.fillStyle = "rgba(10,43,56,.9)"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#2b7285"; c.stroke();
  c.fillStyle = "#ffe9b0"; c.font = "900 16px system-ui"; c.fillText("VALVES · LOW→HIGH", 1140, 262);
  [["green", "#2ecc71"], ["brass", "#e8b45a"], ["red", "#e74c3c"]].forEach(([name, col], i) => {
    const vx = 1086 + i * 54, vy = 318, done = s.valves.includes(name);
    c.fillStyle = "#8a5a2b"; c.fillRect(vx - 5, vy, 10, 52);
    c.beginPath(); c.arc(vx, vy, 24, 0, 7); c.lineWidth = 8; c.strokeStyle = done ? "#a7f3d0" : col; c.stroke();
    for (let sp = 0; sp < 3; sp++) { const a = t * (done ? 2.2 : 0.15) + sp * Math.PI * 2 / 3;
      c.beginPath(); c.moveTo(vx, vy); c.lineTo(vx + Math.cos(a) * 22, vy + Math.sin(a) * 22); c.lineWidth = 5; c.stroke(); }
    c.fillStyle = "#fff7e0"; c.font = "800 12px system-ui"; c.fillText(name.toUpperCase() + (done ? " ✓" : ""), vx, vy + 68);
    if (done) for (let p = 0; p < 5; p++) { const py = vy - 26 - ((t * 46 + p * 17) % 58);
      c.beginPath(); c.arc(vx + Math.sin(t * 3 + p) * 9, py, 6 + p * 1.6, 0, 7); c.fillStyle = "rgba(235,250,255,.5)"; c.fill(); }
  });
  // chained chest
  const cx = 1036, cy = 478 + bob * 0.4;
  rr(c, cx, cy + 34, 196, 98, 10); c.fillStyle = grad(c, cx, cy, cx, cy + 132, [[0, "#7a4a21"], [1, "#4a2a10"]]); c.fill();
  c.beginPath(); c.arc(cx + 98, cy + 40, 98, Math.PI, 0); c.fillStyle = s.chestOpen ? "#2b1a08" : "#8a5a2b"; c.fill();
  if (s.chestOpen) { const g = c.createRadialGradient(cx + 98, cy + 34, 4, cx + 98, cy + 34, 90);
    g.addColorStop(0, "rgba(255,220,130,.95)"); g.addColorStop(1, "rgba(255,220,130,0)"); c.fillStyle = g; c.fillRect(cx, cy - 60, 196, 130);
    symbol(c, "KEY", cx + 98, cy + 26, 26, "#ffd166"); }
  c.fillStyle = "#c98a3d"; for (const bx of [cx + 18, cx + 90, cx + 162]) c.fillRect(bx, cy + 6, 16, 126);
  if (!s.chestOpen) { c.strokeStyle = "#cfd8dc"; c.lineWidth = 7; c.setLineDash([11, 7]);
    c.beginPath(); c.moveTo(cx - 6, cy + 20); c.quadraticCurveTo(cx + 98, cy + 84, cx + 202, cy + 20); c.stroke(); c.setLineDash([]);
    rr(c, cx + 80, cy + 52, 36, 42, 7); c.fillStyle = "#90a4ae"; c.fill();
    c.beginPath(); c.arc(cx + 98, cy + 70, 8, 0, 7); c.fillStyle = "#10222e"; c.fill(); }
  label(c, s.chestOpen ? "CHEST OPEN · KEY TAKEN" : "CHAINED CHEST", cx + 98, cy + 152, s.chestOpen ? "#a7f3d0" : "#ffd166");
  // floating crate + bottle + tool rack + lamp (foreground, in the water)
  const fy = 600 + bob;
  rr(c, 168, fy, 168, 80, 8); c.fillStyle = "#8a5a2b"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#5b3a08"; c.stroke();
  c.strokeStyle = "#5b3a08"; c.lineWidth = 5; c.beginPath(); c.moveTo(168, fy); c.lineTo(336, fy + 80); c.moveTo(336, fy); c.lineTo(168, fy + 80); c.stroke();
  if (s.crateOpen) { c.fillStyle = "#a7f3d0"; c.font = "900 20px system-ui"; c.fillText("FUSE ✓", 252, fy + 46); }
  label(c, "FLOATING CRATE", 252, fy - 20);
  c.save(); c.translate(434, 656 + bob); c.rotate(0.5 + Math.sin(t * 1.3) * 0.08);
  rr(c, -14, -34, 28, 62, 12); c.fillStyle = "rgba(127,231,220,.55)"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#dffcff"; c.stroke();
  rr(c, -8, -14, 16, 30, 3); c.fillStyle = "#f3e5c3"; c.fill(); c.restore();
  label(c, "BOTTLE NOTE", 434, 598);
  rr(c, 792, 596 + bob * 0.5, 130, 84, 8); c.fillStyle = "rgba(16,34,46,.92)"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#2b7285"; c.stroke();
  symbol(c, "KEY", 830, 630 + bob * 0.5, 17, "#ffd166");
  c.beginPath(); c.arc(884, 630 + bob * 0.5, 19, 0, 7); c.lineWidth = 7; c.strokeStyle = "#e8b45a"; c.stroke();
  label(c, "TOOL RACK", 857, 578);
  const lx = 498, ly = 648 + bob * 0.6;
  const lg = c.createRadialGradient(lx, ly, 2, lx, ly, 86); lg.addColorStop(0, "rgba(255,205,100,.85)"); lg.addColorStop(1, "rgba(255,205,100,0)");
  c.fillStyle = lg; c.fillRect(lx - 90, ly - 90, 180, 180);
  rr(c, lx - 20, ly - 34, 40, 62, 9); c.fillStyle = "#37424c"; c.fill();
  c.beginPath(); c.ellipse(lx, ly - 2, 11, 19, 0, 0, 7); c.fillStyle = "#ffd166"; c.fill();
  label(c, "LAMP", lx, ly - 58);
}

function drawWater(c, s, t) {
  const top = 728 - s.tide * 300; // ankle-deep at start, waist-deep at the limit
  const g = grad(c, 0, top, 0, 728, [[0, "rgba(64,190,205,.72)"], [0.25, "rgba(23,110,140,.82)"], [1, "rgba(6,45,66,.95)"]]);
  c.beginPath(); c.moveTo(0, top);
  for (let x = 0; x <= W; x += 32) c.lineTo(x, top + Math.sin(t * 2.2 + x * 0.02) * 4.5);
  c.lineTo(W, 728); c.lineTo(0, 728); c.closePath(); c.fillStyle = g; c.fill();
  // door reflection column + shimmering streaks (lower third is never empty)
  const rg = grad(c, 640, top, 640, 728, [[0, "rgba(255,205,100,.30)"], [1, "rgba(255,205,100,0)"]]);
  c.fillStyle = rg; c.beginPath(); c.moveTo(520, top); c.lineTo(760, top); c.lineTo(840, 728); c.lineTo(440, 728); c.closePath(); c.fill();
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + Math.sin(t * 1.4 + i) * 22) % W, y = top + 14 + ((i * 61) % Math.max(30, 714 - top));
    c.strokeStyle = i % 3 ? "rgba(190,245,255,.4)" : "rgba(255,220,150,.55)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34 + (i % 5) * 9, y); c.stroke();
  }
  // ripple rings around floating props
  for (const [x, r] of [[252, 108], [434, 58], [765, 88], [1124, 62], [1134, 120]]) {
    for (let k = 0; k < 2; k++) { const rr2 = r * (0.75 + ((t * 0.35 + k * 0.5) % 0.5));
      c.beginPath(); c.ellipse(x, top + 26, rr2, rr2 * 0.16, 0, 0, 7); c.strokeStyle = "rgba(220,250,255,.4)"; c.lineWidth = 2.5; c.stroke(); }
  }
  c.fillStyle = "rgba(255,247,224,.95)"; c.font = "900 18px system-ui"; c.textAlign = "left";
  c.fillText(s.won ? "WATER DRAINING →" : "▲ RISING TIDE", 22, top - 14);
}

function drawHud(c, s, shot) {
  c.fillStyle = "rgba(5,20,28,.94)"; c.fillRect(0, 0, W, 54);
  c.strokeStyle = "rgba(255,209,102,.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 54); c.lineTo(W, 54); c.stroke();
  c.textAlign = "left"; c.fillStyle = "#ffd166"; c.font = "900 25px system-ui";
  c.fillText(TITLE, 20, 36);
  c.fillStyle = "#cfeef5"; c.font = "700 15px system-ui"; c.fillText(TAGLINE, 268, 36);
  // lock chain 1-2-3 with names
  const states = [s.lock1, s.lock2, s.lock3];
  LOCKS.forEach((lock, i) => {
    const x = 618 + i * 168;
    rr(c, x, 10, 156, 34, 17); c.fillStyle = states[i] ? "#14532d" : "rgba(255,255,255,.08)"; c.fill();
    c.lineWidth = 2; c.strokeStyle = states[i] ? "#a7f3d0" : "rgba(255,209,102,.65)"; c.stroke();
    c.fillStyle = states[i] ? "#a7f3d0" : "#ffe9b0"; c.font = "900 15px system-ui"; c.textAlign = "center";
    c.fillText((states[i] ? "✓ " : "🔒 ") + ["1 RINGS", "2 KEYPAD", "3 VALVES+KEY"][i], x + 78, 32);
  });
  // tide meter + timer + score, one dominant payoff number
  const remain = Math.max(0, 600 - Math.floor(s.time));
  c.textAlign = "right"; c.fillStyle = "#7fe7dc"; c.font = "900 22px system-ui";
  c.fillText("TIDE " + Math.floor(remain / 60) + ":" + String(remain % 60).padStart(2, "0"), W - 20, 36);
  // message strip above inventory
  c.fillStyle = "rgba(5,20,28,.9)"; c.fillRect(0, 692, W, 36);
  c.fillStyle = "#fff7e0"; c.font = "700 19px system-ui"; c.textAlign = "center";
  c.fillText(s.message, W / 2, 716);
  c.fillStyle = "#ffd166"; c.font = "900 17px system-ui"; c.textAlign = "right";
  c.fillText("CLUES " + s.cluesFound.length + "/" + CLUES.length + " · SCORE " + score(s), W - 18, 716);
  if (shot === "cover") { // big cover title over the upper wall, room still owns the frame
    c.textAlign = "center";
    c.font = "900 74px system-ui"; c.lineWidth = 12; c.strokeStyle = "rgba(5,20,28,.9)";
    c.strokeText(TITLE, W / 2, 128); c.fillStyle = "#ffd166"; c.fillText(TITLE, W / 2, 128);
    c.font = "900 30px system-ui"; c.lineWidth = 8; c.strokeText(TAGLINE, W / 2, 168);
    c.fillStyle = "#eafcff"; c.fillText(TAGLINE, W / 2, 168);
  }
}

function drawInventory(c, s) {
  c.fillStyle = "rgba(5,20,28,.96)"; c.fillRect(0, 728, W, 72);
  c.strokeStyle = "rgba(255,209,102,.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 728); c.lineTo(W, 728); c.stroke();
  c.fillStyle = "#ffd166"; c.font = "900 17px system-ui"; c.textAlign = "left"; c.fillText("INVENTORY", 20, 770);
  ITEMS.forEach((item, i) => {
    const x = 158 + i * 138, got = s.inventory.includes(item.id);
    rr(c, x, 738, 126, 52, 10); c.fillStyle = got ? "rgba(255,209,102,.16)" : "rgba(255,255,255,.05)"; c.fill();
    c.lineWidth = 2; c.strokeStyle = got ? "#ffd166" : "rgba(255,255,255,.22)"; c.stroke();
    c.globalAlpha = got ? 1 : 0.34;
    symbol(c, item.icon === "key" ? "KEY" : item.icon === "chart" ? "WAVE" : item.icon === "lamp" ? "STAR" : item.icon === "note" ? "SHELL" : "ANCHOR", x + 24, 764, 13, "#ffd166");
    c.fillStyle = "#fff7e0"; c.font = "900 14px system-ui"; c.textAlign = "left"; c.fillText(item.name, x + 44, 769);
    c.globalAlpha = 1;
  });
}

function drawJuice(c, s, t) {
  for (const b of s.bursts) {
    for (let i = 0; i < 34; i++) {
      const a = i / 34 * Math.PI * 2, d = b.t * (150 + (i % 7) * 26);
      const x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d + b.t * b.t * 90;
      c.beginPath(); c.arc(x, y, Math.max(1, 5.5 - b.t * 3.4), 0, 7);
      c.fillStyle = b.color; c.globalAlpha = Math.max(0, 1 - b.t / 1.4); c.fill(); c.globalAlpha = 1;
    }
    c.beginPath(); c.arc(b.x, b.y, 26 + b.t * 130, 0, 7); c.lineWidth = 5;
    c.strokeStyle = b.color; c.globalAlpha = Math.max(0, 0.8 - b.t * 0.6); c.stroke(); c.globalAlpha = 1;
  }
  for (const f of s.floaters) {
    const k = Math.min(1, f.t * 3), scale = 0.7 + k * 0.45, y = f.y - f.t * 42;
    c.save(); c.translate(f.x, y); c.scale(scale, scale);
    c.font = "900 34px system-ui"; c.textAlign = "center";
    c.lineWidth = 9; c.strokeStyle = "rgba(5,20,28,.92)"; c.globalAlpha = Math.max(0, 1 - Math.max(0, f.t - 1.7) / 0.9);
    c.strokeText(f.text, 0, 0); c.fillStyle = f.color; c.fillText(f.text, 0, 0); c.restore(); c.globalAlpha = 1;
  }
  if (s.flash > 0) { c.fillStyle = "rgba(255,240,200," + (s.flash * 0.22) + ")"; c.fillRect(0, 0, W, H); }
}

export function draw(c, s, t, shot = "") {
  c.save();
  if (s.shake > 0) c.translate(Math.sin(t * 61) * s.shake * 9, Math.cos(t * 53) * s.shake * 7);
  drawRoom(c, s, t);
  drawDoor(c, s, t);
  drawWater(c, s, t);
  drawProps(c, s, t);
  drawJuice(c, s, t);
  c.restore();
  drawHud(c, s, shot);
  drawInventory(c, s);
  if (s.lost) {
    c.fillStyle = "rgba(4,16,24,.72)"; c.fillRect(0, 54, W, 674);
    c.textAlign = "center"; c.fillStyle = "#7fe7dc"; c.font = "900 64px system-ui";
    c.fillText("THE TIDE WINS", W / 2, 360);
    c.fillStyle = "#fff7e0"; c.font = "800 26px system-ui";
    c.fillText("Waist-deep. Press R to run the vault again.", W / 2, 410);
  }
}
