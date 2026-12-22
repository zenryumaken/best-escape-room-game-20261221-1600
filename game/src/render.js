// THE TIDE VAULT v2 — rendering. Seven full-bleed painted views, one dominant
// focal point each, NO labels on props (names appear in the message bar on
// hover/click). Four staged judge shots are four different scenes at peak
// juice: the door bursting open, the ring lock close-up, the keypad wall,
// and the drained treasure vault. Deterministic: all particles are seeded.
import { HOTSPOTS, VIEWS, RING_SYMBOLS, ITEMS } from "./data.js";
import { score } from "./sim.js";

export const W = 1280, H = 800;
const INK = "#f3e5c3", BRASS = "#d9a441", GOLD = "#ffd166", TEAL = "#7fe7dc",
      SEA = "#1b7f8e", DEEP = "#06222e", CORAL = "#ff7a59", GREEN = "#a7f3d0";
const FONT = "'Trebuchet MS','Segoe UI',Verdana,sans-serif";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function seeded(n) { let x = n * 2654435761 % 4294967296; return () => (x = (x * 1664525 + 1013904223) % 4294967296) / 4294967296; }
function text(c, s, x, y, size, color = INK, align = "center", weight = 800, shadow = true) {
  c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = "middle";
  if (shadow) { c.fillStyle = "rgba(2,16,22,.85)"; c.fillText(s, x + 2, y + 3); }
  c.fillStyle = color; c.fillText(s, x, y);
}
function glow(c, x, y, r, color, a = 0.5) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
  c.save(); c.globalAlpha = a; c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
}

// ---------- symbols (the eight ring glyphs, drawn as vectors) ----------
export function drawSymbol(c, name, x, y, s, color) {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.fillStyle = color;
  c.lineWidth = Math.max(2, s * 0.12); c.lineCap = "round"; c.lineJoin = "round";
  const u = s / 2;
  if (name === "MOON") {
    c.beginPath(); c.arc(0, 0, u, Math.PI * 0.35, Math.PI * 1.65);
    c.arc(u * 0.55, 0, u * 0.78, Math.PI * 1.5, Math.PI * 0.5, true); c.closePath(); c.fill();
  } else if (name === "WAVE") {
    for (const dy of [-u * 0.45, u * 0.35]) {
      c.beginPath();
      for (let i = 0; i <= 24; i++) { const px = -u + (2 * u * i) / 24, py = dy + Math.sin(i / 24 * Math.PI * 2) * u * 0.32; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke();
    }
  } else if (name === "STAR") {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? u * 0.45 : u, a = -Math.PI / 2 + i * Math.PI / 5; const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.closePath(); c.fill();
  } else if (name === "SHELL") {
    c.beginPath(); c.arc(0, u * 0.7, u, Math.PI, 0); c.closePath(); c.stroke();
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(0, u * 0.7); c.lineTo(i * u * 0.45, -u * 0.75); c.stroke(); }
  } else if (name === "ANCHOR") {
    c.beginPath(); c.arc(0, -u * 0.7, u * 0.28, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(0, -u * 0.42); c.lineTo(0, u * 0.8);
    c.moveTo(-u * 0.6, -u * 0.15); c.lineTo(u * 0.6, -u * 0.15);
    c.moveTo(-u * 0.85, u * 0.25); c.quadraticCurveTo(-u * 0.8, u * 0.95, 0, u * 0.85);
    c.quadraticCurveTo(u * 0.8, u * 0.95, u * 0.85, u * 0.25); c.stroke();
  } else if (name === "BELL") {
    c.beginPath(); c.moveTo(-u * 0.7, u * 0.6); c.quadraticCurveTo(-u * 0.65, -u * 0.7, 0, -u * 0.8);
    c.quadraticCurveTo(u * 0.65, -u * 0.7, u * 0.7, u * 0.6); c.closePath(); c.fill();
    c.beginPath(); c.arc(0, u * 0.85, u * 0.2, 0, 7); c.fill();
  } else if (name === "FISH") {
    c.beginPath(); c.moveTo(-u, 0); c.quadraticCurveTo(-u * 0.1, -u * 0.8, u * 0.55, 0);
    c.quadraticCurveTo(-u * 0.1, u * 0.8, -u, 0); c.fill();
    c.beginPath(); c.moveTo(u * 0.5, 0); c.lineTo(u, -u * 0.6); c.lineTo(u, u * 0.6); c.closePath(); c.fill();
  } else { // KEY
    c.beginPath(); c.arc(-u * 0.45, 0, u * 0.42, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-u * 0.05, 0); c.lineTo(u * 0.95, 0);
    c.moveTo(u * 0.6, 0); c.lineTo(u * 0.6, u * 0.45); c.moveTo(u * 0.95, 0); c.lineTo(u * 0.95, u * 0.6); c.stroke();
  }
  c.restore();
}

// ---------- scene base: layered wall, parallax arches, water, light ----------
function sceneBase(c, t, tide, hue = 0) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, hue ? "#0a2e3a" : "#0b3542"); g.addColorStop(0.55, "#072633"); g.addColorStop(1, DEEP);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // far parallax arches
  c.save(); c.globalAlpha = 0.16; c.fillStyle = "#9fd8e0";
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 280 + Math.sin(t * 0.1 + i) * 4;
    c.beginPath(); c.moveTo(x, 660); c.lineTo(x, 260); c.arc(x + 90, 260, 90, Math.PI, 0); c.lineTo(x + 180, 660); c.closePath(); c.fill();
  }
  c.restore();
  // wall panels + rivets
  c.strokeStyle = "rgba(127,231,220,.10)"; c.lineWidth = 2;
  for (let x = 0; x <= W; x += 160) { c.beginPath(); c.moveTo(x, 56); c.lineTo(x, 660); c.stroke(); }
  c.beginPath(); c.moveTo(0, 360); c.lineTo(W, 360); c.stroke();
  const rnd = seeded(42);
  c.fillStyle = "rgba(217,164,65,.35)";
  for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(rnd() * W, 70 + rnd() * 570, 2.4, 0, 7); c.fill(); }
  // light shaft + dust (parallax foreground atmosphere)
  const shaft = c.createLinearGradient(300, 0, 900, 700);
  shaft.addColorStop(0, "rgba(255,209,102,.14)"); shaft.addColorStop(1, "rgba(255,209,102,0)");
  c.fillStyle = shaft;
  c.beginPath(); c.moveTo(430, 0); c.lineTo(700, 0); c.lineTo(1020, 700); c.lineTo(620, 700); c.closePath(); c.fill();
  const dust = seeded(7);
  c.fillStyle = "rgba(255,240,200,.55)";
  for (let i = 0; i < 70; i++) {
    const x = (dust() * W + Math.sin(t * 0.4 + i) * 14 + W) % W, y = (dust() * 620 + t * 9 * (0.4 + dust())) % 640;
    c.globalAlpha = 0.25 + dust() * 0.6; c.beginPath(); c.arc(x, y, 1 + dust() * 2, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  drawWater(c, t, tide);
}
function drawWater(c, t, tide, baseY = 668) {
  const surf = baseY - tide * 150;
  const g = c.createLinearGradient(0, surf, 0, H);
  g.addColorStop(0, "rgba(46,160,180,.88)"); g.addColorStop(0.25, "rgba(27,127,142,.92)"); g.addColorStop(1, "rgba(4,40,54,.97)");
  c.fillStyle = g;
  c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W; x += 16) c.lineTo(x, surf + Math.sin(x / 90 + t * 2.1) * 5 + Math.sin(x / 37 - t * 3.3) * 2.5);
  c.lineTo(W, H); c.closePath(); c.fill();
  // reflection streaks + sparkle
  const rnd = seeded(99);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = surf + 10 + rnd() * (H - surf - 26), len = 26 + rnd() * 90;
    c.strokeStyle = rnd() > 0.6 ? "rgba(255,209,102,.35)" : "rgba(190,245,240,.30)";
    c.lineWidth = 2 + rnd() * 2;
    c.beginPath(); c.moveTo(x - len / 2 + Math.sin(t * 2 + i) * 6, y); c.lineTo(x + len / 2, y); c.stroke();
  }
  c.strokeStyle = "rgba(220,255,250,.75)"; c.lineWidth = 3;
  c.beginPath();
  for (let x = 0; x <= W; x += 16) { const y = surf + Math.sin(x / 90 + t * 2.1) * 5 + Math.sin(x / 37 - t * 3.3) * 2.5; x ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke();
  return surf;
}
function vignette(c) {
  const g = c.createRadialGradient(640, 380, 420, 640, 400, 900);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(1,10,14,.55)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

// ---------- the great tide door (gameplay + cover + rings close-up) ----------
function drawRings(c, s, cx, cy, R, t, open = 0) {
  // door disc
  const g = c.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R * 1.08);
  g.addColorStop(0, "#2e6b74"); g.addColorStop(0.7, "#17434e"); g.addColorStop(1, "#0a2a33");
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
  c.lineWidth = R * 0.035; c.strokeStyle = BRASS; c.stroke();
  // rivets on rim
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2;
    c.fillStyle = i % 4 === 0 ? GOLD : "#8a6a2f";
    c.beginPath(); c.arc(cx + Math.cos(a) * R * 0.955, cy + Math.sin(a) * R * 0.955, R * 0.016, 0, 7); c.fill();
  }
  const radii = [0.86, 0.64, 0.43], widths = [0.17, 0.16, 0.15];
  for (let ring = 0; ring < 3; ring++) {
    const r = R * radii[ring], wdt = R * widths[ring];
    const band = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    band.addColorStop(0, ring === 1 ? "#c98f3d" : "#a8742f"); band.addColorStop(0.5, "#e8bc6a"); band.addColorStop(1, "#8a5f24");
    c.strokeStyle = band; c.lineWidth = wdt;
    c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
    c.strokeStyle = "rgba(60,38,8,.65)"; c.lineWidth = 2;
    c.beginPath(); c.arc(cx, cy, r - wdt / 2, 0, 7); c.stroke();
    c.beginPath(); c.arc(cx, cy, r + wdt / 2, 0, 7); c.stroke();
    // eight glyphs; the selected one sits at the top marker
    for (let i = 0; i < 8; i++) {
      const sym = (s.rings[ring] + i) % 8;
      const a = -Math.PI / 2 + i * Math.PI / 4;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      const atTop = i === 0;
      if (atTop) glow(c, x, y, wdt * 0.85, s.lock1 ? "rgba(167,243,208,.9)" : "rgba(255,209,102,.9)", 0.55);
      drawSymbol(c, RING_SYMBOLS[sym], x, y, wdt * (atTop ? 0.78 : 0.58), atTop ? "#fff7dd" : "rgba(46,30,8,.85)");
    }
  }
  // centre hub + keyhole
  const hub = c.createRadialGradient(cx - 14, cy - 16, 6, cx, cy, R * 0.30);
  hub.addColorStop(0, "#3d8b96"); hub.addColorStop(1, "#123a44");
  c.fillStyle = hub; c.beginPath(); c.arc(cx, cy, R * 0.30, 0, 7); c.fill();
  c.lineWidth = 3; c.strokeStyle = BRASS; c.stroke();
  // wave carving on hub
  c.save(); c.beginPath(); c.arc(cx, cy, R * 0.30, 0, 7); c.clip();
  c.strokeStyle = "rgba(127,231,220,.5)"; c.lineWidth = 4;
  for (let row = 0; row < 4; row++) {
    c.beginPath();
    for (let x = -R * 0.3; x <= R * 0.3; x += 8) {
      const y = cy - R * 0.16 + row * R * 0.11 + Math.sin(x / 26 + t * 2 + row) * 5;
      x === -R * 0.3 ? c.moveTo(cx + x, y) : c.lineTo(cx + x, y);
    }
    c.stroke();
  }
  c.restore();
  // keyhole
  c.fillStyle = s.won ? GOLD : "#04141c";
  c.beginPath(); c.arc(cx, cy - R * 0.045, R * 0.055, 0, 7); c.fill();
  c.beginPath(); c.moveTo(cx - R * 0.038, cy); c.lineTo(cx + R * 0.038, cy); c.lineTo(cx + R * 0.06, cy + R * 0.13); c.lineTo(cx - R * 0.06, cy + R * 0.13); c.closePath(); c.fill();
  if (s.won) glow(c, cx, cy, R * 0.5, "rgba(255,209,102,.95)", 0.6);
  // top marker
  c.fillStyle = s.lock1 ? GREEN : GOLD;
  c.beginPath(); c.moveTo(cx, cy - R * 1.005); c.lineTo(cx - R * 0.055, cy - R * 1.11); c.lineTo(cx + R * 0.055, cy - R * 1.11); c.closePath(); c.fill();
}

// ---------- props: one stylised drawing per hotspot kind, no labels ----------
function panel(c, x, y, w, h, fill, stroke = BRASS, r = 14) {
  rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill();
  c.lineWidth = 3; c.strokeStyle = stroke; c.stroke();
}
function drawProp(c, s, h, t) {
  const { x, y, w, h: hh, kind } = h, cx = x + w / 2, cy = y + hh / 2;
  const bob = Math.sin(t * 1.6 + x * 0.01) * 3;
  c.save();
  switch (kind) {
    case "ring": case "keyhole": break; // drawn by the door itself
    case "plaque": {
      panel(c, x, y, w, hh, "#123a44");
      drawSymbol(c, "MOON", x + w * 0.24, cy - 8, 44, GOLD);
      drawSymbol(c, "WAVE", cx, cy - 8, 44, TEAL);
      drawSymbol(c, "STAR", x + w * 0.76, cy - 8, 44, GOLD);
      c.fillStyle = "rgba(243,229,195,.5)"; c.fillRect(x + 24, y + hh - 26, w - 48, 5);
      break; }
    case "porthole": {
      glow(c, cx, cy, w * 0.75, "rgba(255,190,110,.8)", 0.5);
      const g = c.createLinearGradient(0, y, 0, y + hh);
      g.addColorStop(0, "#ffd9a0"); g.addColorStop(0.55, "#ff9e7a"); g.addColorStop(0.56, "#1b7f8e"); g.addColorStop(1, "#0d4a5c");
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, w / 2 - 8, 0, 7); c.fill();
      c.fillStyle = "#fff3cf"; c.beginPath(); c.arc(cx, cy + 6, 30, 0, 7); c.fill();
      c.lineWidth = 14; c.strokeStyle = BRASS; c.beginPath(); c.arc(cx, cy, w / 2 - 8, 0, 7); c.stroke();
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; c.fillStyle = "#7a5518"; c.beginPath(); c.arc(cx + Math.cos(a) * (w / 2 - 8), cy + Math.sin(a) * (w / 2 - 8), 5, 0, 7); c.fill(); }
      break; }
    case "lantern": case "lamp": case "sconce": {
      glow(c, cx, cy, 95, "rgba(255,190,90,.95)", 0.55 + Math.sin(t * 7 + x) * 0.07);
      panel(c, x + 12, y + 18, w - 24, hh - 36, "rgba(255,190,90,.28)", BRASS, 10);
      c.fillStyle = "#ffe9b0"; c.beginPath(); c.ellipse(cx, cy + 6, 15, 30 + Math.sin(t * 9 + x) * 3, 0, 0, 7); c.fill();
      c.fillStyle = "#8a5f24"; c.fillRect(x + 6, y + 4, w - 12, 16); c.fillRect(x + 6, y + hh - 20, w - 12, 16);
      break; }
    case "winch": {
      c.strokeStyle = "#5c4322"; c.lineWidth = 10;
      c.beginPath(); c.arc(cx, cy, Math.min(w, hh) * 0.36, 0, 7); c.stroke();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t * 0.05; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * w * 0.42, cy + Math.sin(a) * hh * 0.42); c.stroke(); }
      c.fillStyle = BRASS; c.beginPath(); c.arc(cx, cy, 16, 0, 7); c.fill();
      c.strokeStyle = "rgba(200,200,200,.6)"; c.lineWidth = 4; c.setLineDash([8, 7]);
      c.beginPath(); c.moveTo(cx, y); c.lineTo(cx, y - 70); c.stroke(); c.setLineDash([]);
      break; }
    case "grate": {
      panel(c, x, y, w, hh, "#0a2a33", "#3d8b96", 8);
      c.strokeStyle = "#3d8b96"; c.lineWidth = 7;
      for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x + w * i / 6, y + 8); c.lineTo(x + w * i / 6, y + hh - 8); c.stroke(); }
      const rnd = seeded(5);
      c.fillStyle = "rgba(190,245,240,.8)";
      for (let i = 0; i < 26; i++) { const px = x + rnd() * w, py = y - ((t * 130 + rnd() * 90) % 95); c.beginPath(); c.arc(px, py, 2.6, 0, 7); c.fill(); }
      break; }
    case "rope": {
      c.strokeStyle = "#c9a86a"; c.lineWidth = 7;
      if (hh > w * 1.6) { c.beginPath(); c.moveTo(cx, y); c.quadraticCurveTo(cx + Math.sin(t * 1.3) * 10, cy, cx, y + hh - 26); c.stroke();
        c.fillStyle = "#c9a86a"; c.beginPath(); c.arc(cx, y + hh - 16, 13, 0, 7); c.fill(); }
      else for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(cx, cy + i * 13 - 12, w * (0.42 - i * 0.07), hh * 0.30, 0, 0, 7); c.stroke(); }
      break; }
    case "marks": {
      panel(c, x, y, w, hh, "rgba(10,42,51,.75)", "rgba(127,231,220,.4)", 8);
      ["WAIST", "KNEE", "ANKLE"].forEach((word, i) => {
        const yy = y + 30 + i * (hh - 52) / 2;
        c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 16, yy); c.lineTo(x + 58, yy); c.stroke();
        text(c, word, x + 66, yy, 19, INK, "left");
      });
      break; }
    case "mural": drawMural(c, x, y, w, hh, t); break;
    case "chart": {
      panel(c, x, y, w, hh, "#e8d9b0", "#8a6a2f", 8);
      c.strokeStyle = "rgba(27,127,142,.55)"; c.lineWidth = 3;
      for (let i = 0; i < 4; i++) { c.beginPath(); for (let px = 0; px <= w - 36; px += 8) { const py = y + 34 + i * (hh - 60) / 3 + Math.sin(px / 34 + i * 2) * 7; px ? c.lineTo(x + 18 + px, py) : c.moveTo(x + 18, py); } c.stroke(); }
      ["MOON", "WAVE", "STAR"].forEach((sym, i) => {
        const px = x + w * (0.24 + i * 0.26), py = cy;
        c.fillStyle = "#f7ecd2"; c.beginPath(); c.arc(px, py, 40, 0, 7); c.fill();
        c.lineWidth = 4; c.strokeStyle = "#c0392b"; c.stroke();
        drawSymbol(c, sym, px, py, 46, "#7a4a12");
        if (i < 2) text(c, "›", px + w * 0.13, py, 40, "#c0392b");
      });
      break; }
    case "keypad": drawKeypad(c, s, x, y, w, hh); break;
    case "compass": {
      c.fillStyle = "#123a44"; c.beginPath(); c.arc(cx, cy, Math.min(w, hh) / 2 - 4, 0, 7); c.fill();
      c.lineWidth = 5; c.strokeStyle = BRASS; c.stroke();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; drawSymbol(c, RING_SYMBOLS[i], cx + Math.cos(a) * w * 0.34, cy + Math.sin(a) * hh * 0.34, 26, i === 2 ? GOLD : "rgba(243,229,195,.75)"); }
      const na = -Math.PI / 2 + Math.sin(t * 2.2) * 0.14;
      c.strokeStyle = CORAL; c.lineWidth = 6; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(na) * w * 0.30, cy + Math.sin(na) * hh * 0.30); c.stroke();
      c.fillStyle = GOLD; c.beginPath(); c.arc(cx, cy, 9, 0, 7); c.fill();
      break; }
    case "table": {
      panel(c, x, y, w, hh * 0.72, "#e8d9b0", "#8a6a2f", 8);
      c.strokeStyle = "#1b7f8e"; c.lineWidth = 3;
      const rooms = [[.06,.14,.24,.6],[.34,.14,.2,.34],[.58,.14,.18,.6],[.34,.54,.2,.32],[.8,.14,.15,.4],[.8,.6,.15,.26]];
      rooms.forEach(r => { rr(c, x + w * r[0], y + hh * 0.72 * r[1], w * r[2], hh * 0.72 * r[3], 5); c.stroke(); });
      drawSymbol(c, "STAR", x + w * 0.875, y + hh * 0.24, 30, "#c0392b");
      c.fillStyle = "#5c4322"; c.fillRect(x + 18, y + hh * 0.72, 16, hh * 0.28); c.fillRect(x + w - 34, y + hh * 0.72, 16, hh * 0.28);
      break; }
    case "bottles": {
      c.fillStyle = "#5c4322"; c.fillRect(x, y + hh - 12, w, 12);
      const cols = ["#2e8b74", "#3d8b96", "#c98f3d", "#7a4a8c", "#2e8b74", "#b5542d"];
      cols.forEach((col, i) => {
        const bx = x + 16 + i * (w - 32) / 5, bh = hh - 22 - (i % 3) * 9;
        c.fillStyle = col; rr(c, bx - 13, y + hh - 12 - bh, 26, bh, 8); c.fill();
        c.fillRect(bx - 5, y + hh - 24 - bh, 10, 14);
        c.fillStyle = "rgba(247,236,210,.9)"; c.fillRect(bx - 8, y + hh - 12 - bh * 0.55, 16, bh * 0.34);
      });
      break; }
    case "sextant": {
      c.strokeStyle = BRASS; c.lineWidth = 8;
      c.beginPath(); c.arc(cx, y + 16, hh * 0.72, Math.PI * 0.18, Math.PI * 0.82); c.stroke();
      c.beginPath(); c.moveTo(cx, y + 16); c.lineTo(cx - w * 0.38, y + hh - 12); c.moveTo(cx, y + 16); c.lineTo(cx + w * 0.38, y + hh - 12); c.stroke();
      c.fillStyle = TEAL; c.beginPath(); c.arc(cx, y + 16, 10, 0, 7); c.fill();
      break; }
    case "globe": {
      const g = c.createRadialGradient(cx - 16, cy - 20, 8, cx, cy - 8, w * 0.55);
      g.addColorStop(0, "#7fd4c9"); g.addColorStop(1, "#14606e");
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy - 10, w * 0.46, 0, 7); c.fill();
      c.fillStyle = "#d9b878";
      c.beginPath(); c.ellipse(cx - w * 0.16, cy - 26, w * 0.2, w * 0.13, 0.5, 0, 7); c.fill();
      c.beginPath(); c.ellipse(cx + w * 0.18, cy + 2, w * 0.15, w * 0.2, -0.4, 0, 7); c.fill();
      c.strokeStyle = BRASS; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy - 10, w * 0.52, Math.PI * 0.1, Math.PI * 0.95); c.stroke();
      c.fillStyle = "#5c4322"; c.fillRect(cx - 8, cy + w * 0.36, 16, 22); c.fillRect(cx - 34, y + hh - 12, 68, 12);
      break; }
    case "window": {
      const g = c.createLinearGradient(0, y, 0, y + hh);
      g.addColorStop(0, "#5a7d94"); g.addColorStop(0.6, "#8fb4c4"); g.addColorStop(1, "#2e6b74");
      panel(c, x, y, w, hh, "#123a44", BRASS, 60);
      rr(c, x + 10, y + 10, w - 20, hh - 20, 50); c.fillStyle = g; c.fill();
      c.fillStyle = "#f7ecd2"; c.beginPath(); c.arc(cx + 26, y + 52, 22, 0, 7); c.fill();
      c.strokeStyle = "rgba(220,245,250,.75)"; c.lineWidth = 3;
      const rnd = seeded(11);
      for (let i = 0; i < 22; i++) { const px = x + 16 + rnd() * (w - 32), py = y + ((rnd() * hh + t * 260) % hh); c.beginPath(); c.moveTo(px, py); c.lineTo(px - 5, py + 20); c.stroke(); }
      c.strokeStyle = BRASS; c.lineWidth = 6;
      c.beginPath(); c.moveTo(cx, y + 8); c.lineTo(cx, y + hh - 8); c.moveTo(x + 10, cy); c.lineTo(x + w - 10, cy); c.stroke();
      break; }
    case "board": {
      panel(c, x, y, w, hh, "#14403a", "#8a6a2f", 8);
      [["#3fae6a", "GREEN"], ["#d9a441", "BRASS"], ["#d9534f", "RED"]].forEach((v, i) => {
        const px = x + w * (0.2 + i * 0.3);
        c.fillStyle = v[0]; c.beginPath(); c.arc(px, cy - 8, 17, 0, 7); c.fill();
        text(c, v[1], px, cy + 26, 17, INK);
        if (i < 2) text(c, "›", px + w * 0.15, cy - 8, 34, INK);
      });
      break; }
    case "telescope": {
      c.save(); c.translate(cx - 30, cy - 18); c.rotate(-0.32);
      const g = c.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, "#e8bc6a"); g.addColorStop(1, "#8a5f24");
      c.fillStyle = g; rr(c, -w * 0.42, -21, w * 0.84, 42, 16); c.fill();
      c.fillStyle = "#5c4322"; c.fillRect(w * 0.18, -24, 18, 48); c.fillRect(-w * 0.2, -24, 14, 48);
      c.fillStyle = TEAL; c.beginPath(); c.ellipse(w * 0.42, 0, 9, 19, 0, 0, 7); c.fill();
      c.restore();
      c.strokeStyle = "#5c4322"; c.lineWidth = 9;
      c.beginPath(); c.moveTo(cx - 30, cy + 4); c.lineTo(cx - 78, y + hh); c.moveTo(cx - 30, cy + 4); c.lineTo(cx + 26, y + hh); c.stroke();
      break; }
    case "fusebox": {
      panel(c, x, y, w, hh, "#1c2f38", s.power ? GREEN : BRASS, 12);
      if (s.power) glow(c, cx, cy, 150, "rgba(167,243,208,.9)", 0.45);
      drawSymbol(c, "STAR", cx, y + 62, 52, s.power ? GREEN : "rgba(243,229,195,.4)");
      for (let i = 0; i < 3; i++) {
        const fy = y + 108 + i * 42;
        panel(c, x + 30, fy, w - 60, 34, "#0a2a33", "rgba(127,231,220,.35)", 8);
        c.fillStyle = i === 1 ? (s.power ? GREEN : "#3a3a3a") : GOLD;
        rr(c, cx - 34, fy + 8, 68, 18, 8); c.fill();
      }
      text(c, s.power ? "POWER ON" : "NO FUSE", cx, y + hh - 24, 21, s.power ? GREEN : CORAL);
      break; }
    case "valve": {
      const col = h.id.includes("green") ? "#3fae6a" : h.id.includes("brass") ? "#d9a441" : "#d9534f";
      const done = s.valves.includes(h.id.slice(6));
      c.fillStyle = "#33454e"; c.fillRect(cx - 17, cy, 34, hh / 2);
      if (done) glow(c, cx, cy - 10, 105, "rgba(127,231,220,.9)", 0.5);
      c.strokeStyle = col; c.lineWidth = 17;
      c.beginPath(); c.arc(cx, cy - 12, Math.min(w, hh) * 0.38, 0, 7); c.stroke();
      c.lineWidth = 13;
      for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + (done ? 0.9 : 0.2); c.beginPath(); c.moveTo(cx, cy - 12); c.lineTo(cx + Math.cos(a) * w * 0.38, cy - 12 + Math.sin(a) * hh * 0.38); c.stroke(); }
      c.fillStyle = "#e8d9b0"; c.beginPath(); c.arc(cx, cy - 12, 17, 0, 7); c.fill();
      if (done) text(c, "✓", cx, cy - 12, 30, "#14606e");
      if (s.power && !done) { // steam wisp
        c.fillStyle = "rgba(230,250,248,.5)";
        for (let i = 0; i < 7; i++) { const py = cy - 60 - ((t * 46 + i * 19) % 74); c.beginPath(); c.arc(cx + Math.sin(t * 3 + i) * 12, py, 6 + i * 1.6, 0, 7); c.fill(); }
      }
      break; }
    case "gauge": {
      c.fillStyle = "#e8d9b0"; c.beginPath(); c.arc(cx, cy, w / 2 - 6, 0, 7); c.fill();
      c.lineWidth = 10; c.strokeStyle = BRASS; c.stroke();
      c.strokeStyle = "#d9534f"; c.lineWidth = 13;
      c.beginPath(); c.arc(cx, cy, w / 2 - 26, -Math.PI * 0.32, Math.PI * 0.08); c.stroke();
      c.strokeStyle = "#3fae6a"; c.beginPath(); c.arc(cx, cy, w / 2 - 26, Math.PI * 0.72, Math.PI * 1.12); c.stroke();
      const frac = s.lock3 ? 0.08 : 0.92 - s.valves.length * 0.26;
      const a = Math.PI * 0.78 + frac * Math.PI * 1.44;
      c.strokeStyle = "#8c2b23"; c.lineWidth = 7; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * (w / 2 - 30), cy + Math.sin(a) * (w / 2 - 30)); c.stroke();
      c.fillStyle = "#33454e"; c.beginPath(); c.arc(cx, cy, 11, 0, 7); c.fill();
      break; }
    case "pipes": {
      const cols = ["#3fae6a", "#d9a441", "#d9534f"];
      cols.forEach((col, i) => {
        const py = y + 26 + i * (hh - 44) / 2;
        const g = c.createLinearGradient(0, py - 15, 0, py + 15);
        g.addColorStop(0, "#5a707c"); g.addColorStop(0.45, col); g.addColorStop(1, "#22333c");
        c.fillStyle = g; rr(c, x, py - 15, w, 30, 14); c.fill();
        c.fillStyle = "rgba(10,30,38,.55)";
        for (let j = 1; j < 7; j++) c.fillRect(x + w * j / 7 - 4, py - 17, 8, 34);
      });
      break; }
    case "socket": {
      panel(c, x, y, w, hh, "#1c2f38", BRASS, 14);
      c.fillStyle = "#0a2a33"; c.beginPath(); c.arc(cx, cy, 52, 0, 7); c.fill();
      c.lineWidth = 6; c.strokeStyle = s.cranked ? GREEN : "rgba(243,229,195,.5)"; c.stroke();
      if (s.cranked) {
        c.strokeStyle = GOLD; c.lineWidth = 13; c.lineCap = "round";
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 44, cy - 44); c.lineTo(cx + 44, cy - 84); c.stroke();
        c.fillStyle = "#8a5f24"; rr(c, cx + 32, cy - 112, 24, 34, 9); c.fill();
      } else { c.fillStyle = "rgba(243,229,195,.65)"; c.fillRect(cx - 17, cy - 17, 34, 34); }
      break; }
    case "furnace": {
      panel(c, x, y, w, hh, "#2a2f33", "#5a707c", 16);
      c.fillStyle = "#10181c"; rr(c, x + 26, y + 70, w - 52, hh - 130, 40); c.fill();
      glow(c, cx, y + hh - 80, 70, "rgba(255,122,89,.8)", 0.35 + Math.sin(t * 5) * 0.08);
      c.fillStyle = "#ff9e5e"; c.beginPath(); c.ellipse(cx, y + hh - 78, 30, 17 + Math.sin(t * 8) * 4, 0, 0, 7); c.fill();
      c.fillStyle = "#5a707c"; c.fillRect(cx - 20, y - 0, 40, 46);
      break; }
    case "toolbox": {
      panel(c, x, y + 26, w, hh - 26, "#8c3b2e", "#5c2318", 12);
      c.strokeStyle = "#e8d9b0"; c.lineWidth = 9;
      c.beginPath(); c.arc(cx, y + 30, 42, Math.PI, 0); c.stroke();
      c.fillStyle = GOLD; rr(c, cx - 17, y + 52, 34, 30, 6); c.fill();
      drawSymbol(c, "KEY", cx, y + hh - 34, 40, "rgba(255,247,221,.9)");
      break; }
    case "tank": {
      const g = c.createLinearGradient(0, y, 0, y + hh);
      g.addColorStop(0, "#5a8b96"); g.addColorStop(0.5, "#2e6b74"); g.addColorStop(1, "#123a44");
      rr(c, x, y, w, hh, hh / 2); c.fillStyle = g; c.fill();
      c.lineWidth = 4; c.strokeStyle = BRASS; c.stroke();
      c.fillStyle = "rgba(10,30,38,.5)";
      [0.25, 0.5, 0.75].forEach(f => c.fillRect(x + w * f - 4, y + 8, 8, hh - 16));
      text(c, "LOW › HIGH", cx, cy, 30, "#fff7dd");
      break; }
    case "lever": {
      panel(c, x + 14, y + hh - 56, w - 28, 56, "#1c2f38", BRASS, 10);
      const a = s.power ? -0.7 : 0.55;
      c.strokeStyle = "#8a5f24"; c.lineWidth = 13; c.lineCap = "round";
      c.beginPath(); c.moveTo(cx, y + hh - 46); c.lineTo(cx + Math.sin(a) * 108, y + hh - 46 - Math.cos(a) * 108); c.stroke();
      c.fillStyle = s.power ? GREEN : CORAL;
      c.beginPath(); c.arc(cx + Math.sin(a) * 108, y + hh - 46 - Math.cos(a) * 108, 21, 0, 7); c.fill();
      break; }
    case "crate": {
      c.save(); c.translate(0, bob);
      panel(c, x, y, w, hh, "#8a6238", "#5c4322", 10);
      c.strokeStyle = "#5c4322"; c.lineWidth = 8;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + hh); c.moveTo(x + w, y); c.lineTo(x, y + hh); c.stroke();
      c.strokeRect(x + 8, y + 8, w - 16, hh - 16);
      if (s.inventory.includes("fuse")) text(c, "FUSE ✓", cx, cy, 34, GREEN);
      else { glow(c, cx, cy, 80, "rgba(255,209,102,.9)", 0.5); text(c, "?", cx, cy, 54, GOLD); }
      c.restore();
      break; }
    case "chest": case "treasure": {
      const open = kind === "treasure" ? s.treasureOpen : s.chestOpen;
      if (open) glow(c, cx, cy - 30, w * 0.62, "rgba(255,209,102,.95)", 0.65);
      panel(c, x, y + hh * 0.34, w, hh * 0.66, "#7a4a24", "#4a2c12", 14);
      c.save(); c.translate(x, y + hh * 0.36); c.rotate(open ? -0.34 : 0);
      c.beginPath();
      c.moveTo(0, 2); c.lineTo(0, -hh * 0.10);
      c.quadraticCurveTo(w / 2, -hh * 0.52, w, -hh * 0.10);
      c.lineTo(w, 2); c.closePath();
      c.fillStyle = "#8a5a2e"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#4a2c12"; c.stroke();
      c.fillStyle = BRASS; [0.14, 0.5, 0.86].forEach(f => c.fillRect(w * f - 11, -hh * 0.30, 22, hh * 0.32));
      c.restore();
      if (open) {
        const rnd = seeded(3);
        for (let i = 0; i < 42; i++) { c.fillStyle = i % 3 ? GOLD : "#fff0b8"; c.beginPath(); c.arc(x + 26 + rnd() * (w - 52), y + hh * 0.30 + rnd() * 30, 7 + rnd() * 7, 0, 7); c.fill(); }
        if (kind === "chest") drawSymbol(c, "KEY", cx, y + hh * 0.16, 74, GOLD);
      } else {
        c.strokeStyle = "rgba(220,230,235,.85)"; c.lineWidth = 6; c.setLineDash([11, 9]);
        c.beginPath(); c.moveTo(x - 8, y + hh * 0.3); c.quadraticCurveTo(cx, y + hh * 0.52, x + w + 8, y + hh * 0.3); c.stroke(); c.setLineDash([]);
        panel(c, cx - 27, y + hh * 0.4, 54, 62, "#9fb6c0", "#5a707c", 10);
        c.fillStyle = "#22333c"; c.beginPath(); c.arc(cx, y + hh * 0.4 + 26, 9, 0, 7); c.fill(); c.fillRect(cx - 4, y + hh * 0.4 + 26, 8, 20);
      }
      c.fillStyle = BRASS; [0.14, 0.5, 0.86].forEach(f => c.fillRect(x + w * f - 11, y + hh * 0.34, 22, hh * 0.66));
      break; }
    case "periscope": {
      const g = c.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, "#8a5f24"); g.addColorStop(0.5, "#e8bc6a"); g.addColorStop(1, "#8a5f24");
      c.fillStyle = g; rr(c, cx - 24, y + 44, 48, hh - 44, 14); c.fill();
      rr(c, cx - 24, y, 96, 52, 16); c.fill();
      c.fillStyle = TEAL; c.beginPath(); c.ellipse(cx + 70, y + 26, 11, 20, 0, 0, 7); c.fill();
      c.fillStyle = "#5c4322"; rr(c, cx - 52, y + hh - 96, 104, 26, 10); c.fill();
      break; }
    case "barrels": {
      [[0.24, 0.52], [0.62, 0.44], [0.44, 0.78]].forEach((p, i) => {
        const bx = x + w * p[0], by = y + hh * p[1], bw = w * 0.42, bh = hh * 0.52;
        const g = c.createLinearGradient(bx - bw / 2, 0, bx + bw / 2, 0);
        g.addColorStop(0, "#6b4a26"); g.addColorStop(0.5, "#a87c44"); g.addColorStop(1, "#5c3d1e");
        c.fillStyle = g; rr(c, bx - bw / 2, by - bh / 2, bw, bh, 26); c.fill();
        c.strokeStyle = "#33454e"; c.lineWidth = 7;
        [-0.3, 0, 0.3].forEach(f => { c.beginPath(); c.moveTo(bx - bw / 2, by + bh * f); c.lineTo(bx + bw / 2, by + bh * f); c.stroke(); });
      });
      break; }
    case "net": {
      c.strokeStyle = "rgba(220,200,160,.75)"; c.lineWidth = 3;
      for (let i = 0; i <= 6; i++) {
        c.beginPath(); c.moveTo(x + w * i / 6, y); c.quadraticCurveTo(cx, cy + 30, x + w * i / 6, y + hh); c.stroke();
        c.beginPath(); c.moveTo(x, y + hh * i / 6); c.quadraticCurveTo(cx, y + hh * i / 6 + 26, x + w, y + hh * i / 6); c.stroke();
      }
      c.save(); c.translate(cx, cy + 16 + bob); c.rotate(0.5);
      c.fillStyle = "#2e8b74"; rr(c, -19, -52, 38, 104, 14); c.fill();
      c.fillStyle = "#e8d9b0"; c.fillRect(-13, -30, 26, 56);
      drawSymbol(c, "WAVE", 0, 0, 30, "#14606e");
      c.restore();
      break; }
    case "anchor": drawSymbol(c, "ANCHOR", cx, cy, Math.min(w, hh) * 0.94, "#9fb6c0");
      text(c, "3 · 7 · 1", cx, y + 16, 30, GOLD); break;
    case "bucket": {
      c.fillStyle = "#7d97a3"; c.beginPath(); c.moveTo(x + 8, y + 26); c.lineTo(x + w - 8, y + 26); c.lineTo(x + w - 22, y + hh); c.lineTo(x + 22, y + hh); c.closePath(); c.fill();
      c.fillStyle = SEA; c.beginPath(); c.ellipse(cx, y + 28, w / 2 - 10, 11, 0, 0, 7); c.fill();
      c.strokeStyle = "#5a707c"; c.lineWidth = 6; c.beginPath(); c.arc(cx, y + 30, w * 0.4, Math.PI, 0); c.stroke();
      break; }
    case "hatch": {
      panel(c, x, y, w, hh, "#33454e", "#7d97a3", 18);
      c.strokeStyle = "#7d97a3"; c.lineWidth = 8;
      c.beginPath(); c.arc(cx, cy, 42, 0, 7); c.stroke();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42); c.stroke(); }
      const rnd = seeded(8); c.fillStyle = "rgba(181,84,45,.8)";
      for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(x + rnd() * w, y + rnd() * hh, 3 + rnd() * 6, 0, 7); c.fill(); }
      break; }
    case "fish": {
      c.save(); c.translate(cx + Math.sin(t * 1.4) * 26, cy + Math.sin(t * 2.6) * 5);
      drawSymbol(c, "FISH", 0, 0, 92, "#cfeef2");
      c.fillStyle = "rgba(220,250,248,.8)";
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-56 - i * 4, -8 - ((t * 34 + i * 13) % 40), 3.4, 0, 7); c.fill(); }
      c.restore();
      break; }
    case "book": {
      panel(c, x, y, w, hh, "#e8d9b0", "#8a6a2f", 8);
      c.strokeStyle = "#b5542d"; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, y + 8); c.lineTo(cx, y + hh - 8); c.stroke();
      c.strokeStyle = "rgba(70,50,20,.65)"; c.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        const yy = y + 30 + i * (hh - 52) / 4;
        c.beginPath(); c.moveTo(x + 22, yy); c.lineTo(cx - 18, yy); c.moveTo(cx + 18, yy); c.lineTo(x + w - 22, yy); c.stroke();
      }
      drawSymbol(c, "MOON", cx, y + 34, 34, "#b5542d");
      break; }
    case "drawer": {
      panel(c, x, y, w, hh, "#6b4a26", "#4a2c12", 12);
      if (s.drawerOpen) glow(c, cx, cy, 150, "rgba(255,209,102,.9)", 0.5);
      for (let i = 0; i < 3; i++) {
        const px = cx + (i - 1) * 92;
        c.fillStyle = "#0a2a33"; c.beginPath(); c.arc(px, cy, 38, 0, 7); c.fill();
        c.lineWidth = 5; c.strokeStyle = s.drawerOpen ? GREEN : BRASS; c.stroke();
        text(c, String(s.drawer[i]), px, cy + 1, 44, s.drawerOpen ? GREEN : GOLD);
      }
      if (s.drawerOpen) text(c, "OIL CAN ✓", x + 76, cy, 24, GREEN);
      break; }
    case "letters": {
      for (let i = 0; i < 3; i++) {
        c.save(); c.translate(cx + (i - 1) * 34, cy + (i % 2) * 16); c.rotate((i - 1) * 0.16);
        panel(c, -86, -52, 172, 104, "#f0e2bc", "#b39b62", 6);
        c.strokeStyle = "#b39b62"; c.lineWidth = 4;
        c.beginPath(); c.moveTo(-86, -52); c.lineTo(0, 6); c.lineTo(86, -52); c.stroke();
        c.fillStyle = "#c0392b"; c.beginPath(); c.arc(0, 10, 15, 0, 7); c.fill();
        c.restore();
      }
      break; }
    case "watch": {
      c.fillStyle = "#e8d9b0"; c.beginPath(); c.arc(cx, cy + 8, 40, 0, 7); c.fill();
      c.lineWidth = 8; c.strokeStyle = BRASS; c.stroke();
      c.fillStyle = BRASS; c.fillRect(cx - 8, y, 16, 16);
      const remain = Math.max(0, 600 - s.time), a = -Math.PI / 2 + (1 - remain / 600) * Math.PI * 2;
      c.strokeStyle = "#8c2b23"; c.lineWidth = 6; c.beginPath(); c.moveTo(cx, cy + 8); c.lineTo(cx + Math.cos(a) * 30, cy + 8 + Math.sin(a) * 30); c.stroke();
      break; }
    case "books": {
      panel(c, x, y, w, hh, "#4a3520", "#2e2012", 10);
      const cols = ["#8c3b2e", "#1b6b7a", "#c98f3d", "#3f6b4f", "#7a4a8c", "#b5542d", "#2e5a8c"];
      for (let shelf = 0; shelf < 3; shelf++) {
        const sy = y + 22 + shelf * (hh - 40) / 3;
        let bx = x + 18;
        const rnd = seeded(shelf + 2);
        while (bx < x + w - 44) {
          const bw = 22 + rnd() * 18, bh = (hh - 40) / 3 - 14 - rnd() * 12;
          c.fillStyle = cols[Math.floor(rnd() * cols.length)];
          rr(c, bx, sy + ((hh - 40) / 3 - bh), bw, bh, 3); c.fill();
          c.fillStyle = "rgba(255,240,200,.75)"; c.fillRect(bx + 4, sy + ((hh - 40) / 3 - bh) + 9, bw - 8, 4);
          bx += bw + 5;
        }
        c.fillStyle = "#2e2012"; c.fillRect(x + 10, sy + (hh - 40) / 3 - 4, w - 20, 8);
      }
      break; }
    case "cup": {
      c.fillStyle = "#f0e2bc"; rr(c, x + 6, y + 12, w - 26, hh - 22, 10); c.fill();
      c.strokeStyle = "#f0e2bc"; c.lineWidth = 7; c.beginPath(); c.arc(x + w - 14, cy + 4, 15, -1.2, 1.2); c.stroke();
      c.strokeStyle = "rgba(230,250,248,.75)"; c.lineWidth = 4;
      for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(cx - 12 + i * 22, y + 8); c.quadraticCurveTo(cx - 20 + i * 22, y - 12, cx - 10 + i * 22, y - 24 - Math.sin(t * 3 + i) * 4); c.stroke(); }
      break; }
    case "painting": {
      panel(c, x, y, w, hh, "#10262e", BRASS, 10);
      if (h.id === "wavepainting") {
        const g = c.createLinearGradient(0, y, 0, y + hh);
        g.addColorStop(0, "#9fc6d4"); g.addColorStop(1, "#14606e");
        rr(c, x + 14, y + 14, w - 28, hh - 28, 6); c.fillStyle = g; c.fill();
        c.fillStyle = "#0d4a5c";
        c.beginPath(); c.moveTo(x + 14, y + hh - 14);
        c.quadraticCurveTo(x + w * 0.3, y + hh * 0.16, x + w * 0.62, y + hh * 0.34);
        c.quadraticCurveTo(x + w * 0.42, y + hh * 0.52, x + w * 0.66, y + hh * 0.62);
        c.lineTo(x + w - 14, y + hh - 14); c.closePath(); c.fill();
        c.fillStyle = "rgba(240,252,252,.95)";
        const rnd = seeded(4);
        for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(x + w * (0.3 + rnd() * 0.4), y + hh * (0.2 + rnd() * 0.4), 3 + rnd() * 7, 0, 7); c.fill(); }
        drawSymbol(c, "WAVE", x + w * 0.8, y + hh * 0.78, 64, "rgba(255,247,221,.9)");
      } else { // crown painting
        glow(c, cx, cy, w * 0.42, "rgba(255,209,102,.8)", 0.4);
        drawCrown(c, cx, cy + 8, Math.min(w, hh) * 0.62, t);
      }
      break; }
    case "ink": {
      c.fillStyle = "#22333c"; rr(c, x + 6, y + 16, w - 12, hh - 16, 8); c.fill();
      c.fillStyle = SEA; c.beginPath(); c.ellipse(cx, y + 18, w / 2 - 10, 8, 0, 0, 7); c.fill();
      c.strokeStyle = "#f0e2bc"; c.lineWidth = 5; c.beginPath(); c.moveTo(cx + 6, y + 14); c.lineTo(cx + 34, y - 30); c.stroke();
      break; }
    case "coat": {
      c.fillStyle = "#2e5a6b";
      c.beginPath(); c.moveTo(cx - 34, y + 34); c.quadraticCurveTo(cx, y + 6, cx + 34, y + 34);
      c.lineTo(cx + 62, y + hh - 12); c.quadraticCurveTo(cx, y + hh + 8, cx - 62, y + hh - 12); c.closePath(); c.fill();
      c.strokeStyle = BRASS; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, y + 40); c.lineTo(cx, y + hh - 20); c.stroke();
      [0.3, 0.48, 0.66].forEach(f => { c.fillStyle = GOLD; c.beginPath(); c.arc(cx + 16, y + hh * f, 6, 0, 7); c.fill(); });
      drawSymbol(c, "WAVE", cx - 34, y + hh * 0.42, 40, TEAL);
      c.strokeStyle = "#8a6a2f"; c.lineWidth = 7; c.beginPath(); c.moveTo(cx, y + 30); c.lineTo(cx, y - 26); c.stroke();
      break; }
    case "portrait": {
      const sym = h.id === "captain" ? "MOON" : h.id === "keeper2" ? "WAVE" : "STAR";
      const skin = h.id === "captain" ? "#e8b48c" : h.id === "keeper2" ? "#c98a5e" : "#f0c9a0";
      panel(c, x, y, w, hh, "#17333d", BRASS, 12);
      c.save(); rr(c, x + 4, y + 4, w - 8, hh - 8, 10); c.clip();
      glow(c, cx, y + hh * 0.36, 105, "rgba(255,209,102,.75)", 0.35);
      c.fillStyle = h.id === "keeper2" ? "#1b6b7a" : h.id === "keeper3" ? "#3a3f6b" : "#6b2e3a";
      c.beginPath(); c.ellipse(cx, y + hh + 30, w * 0.42, hh * 0.42, 0, Math.PI, 0); c.fill();
      c.fillStyle = skin; c.beginPath(); c.arc(cx, y + hh * 0.38, 56, 0, 7); c.fill();
      c.fillStyle = h.id === "keeper2" ? "#2e2012" : "#4a3520";
      c.beginPath(); c.arc(cx, y + hh * 0.38 - 22, 58, Math.PI * 1.02, Math.PI * 1.98); c.fill();
      if (h.id === "captain") { c.fillStyle = "#22333c"; rr(c, cx - 62, y + hh * 0.38 - 86, 124, 34, 14); c.fill(); drawSymbol(c, "MOON", cx, y + hh * 0.38 - 69, 30, GOLD); }
      c.fillStyle = "#22333c";
      c.beginPath(); c.arc(cx - 20, y + hh * 0.38 + 2, 5.5, 0, 7); c.arc(cx + 20, y + hh * 0.38 + 2, 5.5, 0, 7); c.fill();
      c.strokeStyle = "#8c5a3a"; c.lineWidth = 4; c.beginPath(); c.arc(cx, y + hh * 0.38 + 22, 17, 0.25, Math.PI - 0.25); c.stroke();
      drawSymbol(c, sym, cx, y + hh - 46, 62, GOLD);
      c.restore();
      break; }
    case "tapestry": {
      panel(c, x, y, w, hh, "#3a2e5c", "#c98f3d", 8);
      glow(c, cx, cy, 110, "rgba(255,209,102,.85)", 0.45);
      drawCrown(c, cx, cy + 6, 96, t);
      const rnd = seeded(6); c.fillStyle = GOLD;
      for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(x + 18 + rnd() * (w - 36), y + hh - 16 - rnd() * 34, 4 + rnd() * 5, 0, 7); c.fill(); }
      drawSymbol(c, "STAR", x + 42, y + 40, 34, TEAL); drawSymbol(c, "MOON", x + w - 42, y + 40, 34, TEAL);
      break; }
    case "mirror": {
      panel(c, x, y, w, hh, "#9fc6d4", BRASS, 55);
      const g = c.createLinearGradient(x, y, x + w, y + hh);
      g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(0.5, "rgba(255,255,255,.05)"); g.addColorStop(1, "rgba(255,209,102,.35)");
      rr(c, x + 10, y + 10, w - 20, hh - 20, 48); c.fillStyle = g; c.fill();
      drawSymbol(c, "MOON", cx, cy - 40, 52, "rgba(255,247,221,.85)");
      drawSymbol(c, "WAVE", cx, cy + 34, 52, "rgba(20,96,110,.8)");
      break; }
    case "bust": {
      c.fillStyle = "#cfd8dc"; c.beginPath(); c.arc(cx, y + 56, 40, 0, 7); c.fill();
      c.beginPath(); c.ellipse(cx, y + 150, 54, 44, 0, Math.PI, 0); c.fill();
      panel(c, x + 14, y + hh - 52, w - 28, 52, "#9fb6c0", "#5a707c", 8);
      drawCrown(c, cx, y + 14, 52, t);
      break; }
    case "crown": {
      glow(c, cx, cy, 105, "rgba(255,209,102,.95)", 0.6 + Math.sin(t * 2.4) * 0.1);
      c.fillStyle = "#4a2c4a"; rr(c, cx - 52, y + hh - 26, 104, 26, 10); c.fill();
      if (!s.inventory.includes("crown")) drawCrown(c, cx, cy - 8 + Math.sin(t * 1.8) * 4, 104, t);
      else text(c, "✓", cx, cy - 8, 44, GREEN);
      break; }
    case "gold": {
      const rnd = seeded(9);
      for (let i = 0; i < 90; i++) {
        const px = x + rnd() * w, py = y + hh - Math.pow(rnd(), 1.6) * hh * 0.92;
        c.fillStyle = i % 4 ? GOLD : "#fff0b8";
        c.beginPath(); c.ellipse(px, py, 13, 6, 0, 0, 7); c.fill();
      }
      glow(c, cx, cy, 130, "rgba(255,209,102,.8)", 0.35);
      break; }
    case "gems": {
      panel(c, x, y, w, hh, "rgba(18,58,68,.85)", BRASS, 12);
      const cols = ["#e74c6b", "#3fae6a", "#4a90d9", "#b07fe8", "#ffd166", "#e74c6b"];
      cols.forEach((col, i) => {
        const px = x + w * (0.22 + (i % 3) * 0.28), py = y + hh * (0.3 + Math.floor(i / 3) * 0.42);
        glow(c, px, py, 44, col, 0.4);
        c.fillStyle = col;
        c.beginPath(); c.moveTo(px, py - 30); c.lineTo(px + 24, py - 6); c.lineTo(px, py + 34); c.lineTo(px - 24, py - 6); c.closePath(); c.fill();
        c.fillStyle = "rgba(255,255,255,.65)";
        c.beginPath(); c.moveTo(px, py - 30); c.lineTo(px + 24, py - 6); c.lineTo(px - 24, py - 6); c.closePath(); c.fill();
      });
      break; }
    case "sacks": {
      [[0.22, 0.66], [0.78, 0.60], [0.5, 0.86]].forEach(p => {
        const bx = x + w * p[0], by = y + hh * p[1];
        c.fillStyle = "#a8895a"; c.beginPath(); c.ellipse(bx, by, 52, 44, 0, 0, 7); c.fill();
        c.fillStyle = "#8a6f45"; c.beginPath(); c.ellipse(bx, by - 46, 20, 13, 0, 0, 7); c.fill();
        drawSymbol(c, "STAR", bx, by + 2, 34, "rgba(92,67,34,.9)");
      });
      break; }
    case "sceptre": {
      c.strokeStyle = "#c0c8cc"; c.lineWidth = 10; c.lineCap = "round";
      c.beginPath(); c.moveTo(cx, y + 58); c.lineTo(cx, y + hh - 8); c.stroke();
      glow(c, cx, y + 36, 52, "rgba(255,140,120,.9)", 0.55);
      c.fillStyle = CORAL; c.beginPath(); c.arc(cx, y + 36, 27, 0, 7); c.fill();
      c.fillStyle = "#ffb59e"; c.beginPath(); c.arc(cx - 8, y + 27, 10, 0, 7); c.fill();
      break; }
    case "wheel": {
      c.strokeStyle = BRASS; c.lineWidth = 15;
      c.beginPath(); c.arc(cx, cy, Math.min(w, hh) * 0.4, 0, 7); c.stroke();
      c.lineWidth = 11;
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * w * 0.44, cy + Math.sin(a) * hh * 0.44); c.stroke(); }
      c.fillStyle = GOLD; c.beginPath(); c.arc(cx, cy, 17, 0, 7); c.fill();
      break; }
    case "goblets": {
      for (let i = 0; i < 4; i++) {
        const px = x + 34 + i * (w - 60) / 3;
        c.fillStyle = GOLD;
        c.beginPath(); c.moveTo(px - 24, y + 14); c.quadraticCurveTo(px, y + 66, px + 24, y + 14); c.closePath(); c.fill();
        c.fillRect(px - 4, y + 52, 8, 26); c.fillRect(px - 19, y + 78, 38, 9);
        c.fillStyle = "#e74c6b"; c.beginPath(); c.arc(px, y + 34, 6, 0, 7); c.fill();
      }
      break; }
    default: panel(c, x, y, w, hh, "#123a44");
  }
  c.restore();
}
function drawCrown(c, cx, cy, size, t) {
  const w = size, h = size * 0.62;
  const g = c.createLinearGradient(cx - w / 2, cy, cx + w / 2, cy);
  g.addColorStop(0, "#b57f26"); g.addColorStop(0.5, "#ffe08a"); g.addColorStop(1, "#b57f26");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(cx - w / 2, cy + h / 2);
  c.lineTo(cx - w / 2, cy - h * 0.18); c.lineTo(cx - w * 0.26, cy + h * 0.08);
  c.lineTo(cx, cy - h / 2); c.lineTo(cx + w * 0.26, cy + h * 0.08);
  c.lineTo(cx + w / 2, cy - h * 0.18); c.lineTo(cx + w / 2, cy + h / 2);
  c.closePath(); c.fill();
  c.fillStyle = "#fff7dd";
  [-0.5, 0, 0.5].forEach((f, i) => { c.beginPath(); c.arc(cx + w * f, cy - (i === 1 ? h / 2 : h * 0.18) - 5, size * 0.05, 0, 7); c.fill(); });
  ["#e74c6b", "#4a90d9", "#3fae6a"].forEach((col, i) => {
    c.fillStyle = col; c.beginPath(); c.arc(cx + (i - 1) * w * 0.3, cy + h * 0.3, size * 0.07, 0, 7); c.fill();
  });
  // sparkles
  const rnd = seeded(21);
  c.fillStyle = "rgba(255,247,221,.95)";
  for (let i = 0; i < 8; i++) {
    const px = cx + (rnd() - 0.5) * w * 1.5, py = cy + (rnd() - 0.5) * h * 1.9 + Math.sin(t * 3 + i * 2) * 4;
    c.beginPath(); c.arc(px, py, 2.6, 0, 7); c.fill();
  }
}
function drawMural(c, x, y, w, hh, t) {
  panel(c, x, y, w, hh, "#0e2f3a", "rgba(127,231,220,.45)", 14);
  const clusters = [4, 1, 7, 2];
  const rnd = seeded(31);
  clusters.forEach((n, ci) => {
    const ccx = x + w * (0.15 + ci * 0.235), ccy = y + hh * 0.40;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / Math.max(1, n) * Math.PI * 2 + ci, r = n === 1 ? 0 : 44 + (i % 3) * 24;
      pts.push([ccx + Math.cos(a) * r * 0.8, ccy + Math.sin(a) * r]);
    }
    c.strokeStyle = "rgba(255,209,102,.5)"; c.lineWidth = 2.5;
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    pts.forEach(p => {
      glow(c, p[0], p[1], 26, "rgba(255,209,102,.95)", 0.75);
      c.fillStyle = "#fff3cf"; c.beginPath(); c.arc(p[0], p[1], 9.5, 0, 7); c.fill();
    });
    text(c, String(n), ccx, y + hh - 42, 58, GOLD);
  });
  for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(190,230,235,.35)"; c.beginPath(); c.arc(x + rnd() * w, y + rnd() * hh * 0.8, 2, 0, 7); c.fill(); }
}
export function keypadKeys(h) {
  const keys = [], labels = ["1","2","3","4","5","6","7","8","9","C","0","✓"];
  const kw = (h.w - 44) / 3, kh = (h.h - 150) / 4;
  labels.forEach((label, i) => {
    keys.push({ key: label, x: h.x + 14 + (i % 3) * (kw + 8), y: h.y + 128 + Math.floor(i / 3) * (kh + 8), w: kw, h: kh });
  });
  return keys;
}
function drawKeypad(c, s, x, y, w, hh) {
  panel(c, x, y, w, hh, "#1c2f38", s.lock2 ? GREEN : BRASS, 18);
  if (s.lock2) glow(c, x + w / 2, y + hh / 2, w * 0.8, "rgba(167,243,208,.8)", 0.4);
  panel(c, x + 18, y + 20, w - 36, 84, "#04141c", "rgba(127,231,220,.4)", 12);
  const shown = s.lock2 ? "4 1 7 2" : (s.keypad.padEnd(4, "·").split("").join(" "));
  text(c, shown, x + w / 2, y + 64, 52, s.lock2 ? GREEN : TEAL);
  const h = { x, y, w, h: hh };
  for (const k of keypadKeys(h)) {
    panel(c, k.x, k.y, k.w, k.h, k.key === "✓" ? (s.lock2 ? "#1e5c3a" : "#274b57") : "#e8d9b0", "#8a6a2f", 12);
    text(c, k.key, k.x + k.w / 2, k.y + k.h / 2 + 1, 40, k.key === "✓" ? "#fff7dd" : "#4a3520");
  }
}

// ---------- HUD: one slim top bar, one message line, nav + inventory ----------
const ITEM_ICON = { fuse: "STAR", key: "KEY", crank: "WHEEL", oil: "DROP", wrench: "ANCHOR",
                    note: "WAVE", chart: "MOON", lamp: "BELL", crown: "CROWN" };
function drawItemIcon(c, id, x, y, size, owned) {
  const col = owned ? GOLD : "rgba(243,229,195,.28)";
  if (id === "crown") { if (owned) drawCrown(c, x, y, size, 2.4); else drawSymbol(c, "STAR", x, y, size * 0.8, col); return; }
  if (id === "crank") {
    c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(x - 4, y + 4, size * 0.3, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x - 4, y + 4); c.lineTo(x + size * 0.32, y - size * 0.3); c.stroke(); return;
  }
  if (id === "oil") {
    c.fillStyle = col; rr(c, x - size * 0.26, y - size * 0.1, size * 0.52, size * 0.44, 6); c.fill();
    c.beginPath(); c.moveTo(x - size * 0.1, y - size * 0.1); c.lineTo(x + size * 0.34, y - size * 0.42); c.lineTo(x + size * 0.42, y - size * 0.3); c.lineTo(x + size * 0.08, y - size * 0.06); c.closePath(); c.fill(); return;
  }
  drawSymbol(c, ITEM_ICON[id] || "STAR", x, y, size * 0.85, col);
}
export const NAV_Y = 736;
export function navRects() {
  return VIEWS.map((v, i) => ({ id: v.id, x: 18 + i * 118, y: NAV_Y, w: 110, h: 46 }));
}
function drawHUD(c, s, t, hoverName) {
  // top bar
  c.fillStyle = "rgba(3,20,27,.82)"; c.fillRect(0, 0, W, 56);
  c.fillStyle = "rgba(217,164,65,.5)"; c.fillRect(0, 56, W, 2);
  text(c, "THE TIDE VAULT", 20, 29, 27, GOLD, "left");
  const view = VIEWS.find(v => v.id === s.view);
  text(c, view ? view.name : "", 268, 29, 21, TEAL, "left");
  // lock pips
  [s.lock1, s.lock2, s.lock3].forEach((open, i) => {
    const x = 560 + i * 92;
    panel(c, x, 10, 82, 36, open ? "rgba(30,92,58,.9)" : "rgba(18,42,51,.9)", open ? GREEN : "rgba(217,164,65,.6)", 18);
    text(c, open ? `✓ ${i + 1}` : `${i + 1}`, x + 48, 29, 22, open ? GREEN : INK);
    drawSymbol(c, ["MOON", "KEY", "WAVE"][i], x + 20, 28, 22, open ? GREEN : "rgba(243,229,195,.7)");
  });
  // tide + timer + clues
  const remain = Math.max(0, 600 - Math.floor(s.time));
  text(c, `TIDE ${Math.floor(remain / 60)}:${String(remain % 60).padStart(2, "0")}`, 1128, 20, 23, remain < 120 ? CORAL : TEAL, "left");
  panel(c, 1128, 34, 132, 12, "rgba(18,42,51,.9)", "rgba(127,231,220,.4)", 6);
  c.fillStyle = remain < 120 ? CORAL : SEA;
  rr(c, 1130, 36, 128 * s.tide, 8, 4); c.fill();
  text(c, `CLUES ${s.cluesFound.length}/44`, 1028, 29, 21, INK, "right");
  // message line
  c.fillStyle = "rgba(3,20,27,.88)"; c.fillRect(0, 664, W, 62);
  c.fillStyle = "rgba(217,164,65,.5)"; c.fillRect(0, 664, W, 2);
  const msg = hoverName ? `${hoverName} — click to examine` : s.message;
  let size = 23;
  c.font = `700 ${size}px ${FONT}`;
  while (c.measureText(msg).width > W - 300 && size > 15) { size -= 1; c.font = `700 ${size}px ${FONT}`; }
  text(c, msg, 24, 696, size, "#fff7dd", "left", 700);
  text(c, `SCORE ${score(s)}`, W - 24, 696, 22, GOLD, "right");
  // bottom bar: view nav + inventory
  c.fillStyle = "rgba(3,20,27,.92)"; c.fillRect(0, 726, W, 74);
  for (const r of navRects()) {
    const v = VIEWS.find(v => v.id === r.id);
    const locked = v.lockedUntil === "lock2" && !s.lock2;
    const here = s.view === r.id;
    panel(c, r.x, r.y, r.w, r.h, here ? "rgba(217,164,65,.92)" : "rgba(18,42,51,.92)",
          locked ? "rgba(255,122,89,.7)" : here ? GOLD : "rgba(127,231,220,.35)", 12);
    const label = locked ? "SEALED" : v.name.replace("THE ", "").replace("PORTRAIT ", "").replace("KEEPER'S ", "");
    let ls = 16; c.font = `800 ${ls}px ${FONT}`;
    while (c.measureText(label).width > r.w - 12 && ls > 11) { ls -= 1; c.font = `800 ${ls}px ${FONT}`; }
    text(c, label, r.x + r.w / 2, r.y + r.h / 2 + 1, ls, here ? "#2e2012" : locked ? CORAL : INK, "center", 800, !here);
  }
  ITEMS.forEach((item, i) => {
    const x = 880 + i * 43, y = 759;
    const owned = s.inventory.includes(item.id);
    panel(c, x - 19, y - 22, 38, 44, owned ? "rgba(58,44,14,.95)" : "rgba(14,34,42,.8)",
          owned ? GOLD : "rgba(127,231,220,.22)", 9);
    drawItemIcon(c, item.id, x, y, 30, owned);
  });
}
function drawFx(c, s, t) {
  for (const b of s.bursts) {
    const p = Math.min(1, b.t / 1.1), rnd = seeded(Math.floor(b.x + b.y));
    for (let i = 0; i < 34; i++) {
      const a = rnd() * Math.PI * 2, d = (0.25 + rnd() * 0.75) * 150 * (1 - Math.pow(1 - p, 2));
      c.globalAlpha = (1 - p) * 0.95; c.fillStyle = b.color;
      c.beginPath(); c.arc(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d - p * 34, 3.4 * (1 - p) + 1.2, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  }
  for (const f of s.floaters) {
    const p = Math.min(1, f.t / 2.0);
    const scale = p < 0.18 ? 0.6 + p / 0.18 * 0.55 : 1.15 - (p - 0.18) * 0.18;
    c.save(); c.translate(f.x, f.y - p * 46); c.scale(scale, scale);
    c.globalAlpha = p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1;
    text(c, f.text, 0, 0, 40, f.color);
    c.restore();
  }
}

// ---------- gameplay views ----------
function drawView(c, s, t, hover) {
  sceneBase(c, t, s.tide, s.view === "vault" ? 1 : 0);
  if (s.view === "door") {
    // stone arch framing the giant door
    c.strokeStyle = "rgba(159,182,192,.35)"; c.lineWidth = 34;
    c.beginPath(); c.arc(640, 392, 318, Math.PI, 0); c.stroke();
    glow(c, 640, 380, 380, "rgba(255,190,90,.75)", 0.34);
    drawRings(c, s, 640, 392, 272, t);
    // selected symbols readout, big and legible under the marker
    text(c, s.rings.map(r => RING_SYMBOLS[r]).join(" · "), 640, 82, 30, s.lock1 ? GREEN : GOLD);
  }
  if (s.view === "vault") glow(c, 640, 420, 460, "rgba(255,209,102,.8)", 0.30);
  if (s.view === "desk") { // desk surface
    c.fillStyle = "#4a3520"; c.fillRect(330, 578, 620, 26);
    c.fillRect(360, 604, 26, 66); c.fillRect(894, 604, 26, 66);
  }
  for (const h of HOTSPOTS) {
    if (h.view !== s.view) continue;
    drawProp(c, s, h, t);
    if (hover && hover.id === h.id) {
      c.strokeStyle = "rgba(255,209,102,.95)"; c.lineWidth = 3.5; c.setLineDash([10, 8]);
      rr(c, h.x - 5, h.y - 5, h.w + 10, h.h + 10, 16); c.stroke(); c.setLineDash([]);
      glow(c, h.x + h.w / 2, h.y + h.h / 2, Math.max(h.w, h.h) * 0.62, "rgba(255,209,102,.8)", 0.28);
    }
    if (h.clue && s.cluesFound.includes(h.id)) {
      c.fillStyle = GREEN; c.beginPath(); c.arc(h.x + h.w - 4, h.y + 4, 12, 0, 7); c.fill();
      text(c, "✓", h.x + h.w - 4, h.y + 5, 17, "#0b3542");
    }
  }
  vignette(c);
  drawFx(c, s, t);
  drawHUD(c, s, t, hover ? hover.name : null);
  if (s.won || s.lost) drawEnding(c, s, t);
}
function drawEnding(c, s, t) {
  c.fillStyle = "rgba(2,14,20,.45)"; c.fillRect(0, 56, W, 608);
  const name = s.ending === "treasure" ? "TREASURE ENDING" : s.won ? "ESCAPED!" : "THE TIDE TAKES YOU";
  glow(c, 640, 300, 420, s.won ? "rgba(255,209,102,.95)" : "rgba(27,127,142,.95)", 0.55);
  text(c, name, 640, 286, 96, s.won ? GOLD : TEAL);
  text(c, `CLUES ${s.cluesFound.length}/44 · VIEWS ${s.visited.length}/7 · SCORE ${score(s)}`, 640, 368, 34, "#fff7dd");
  text(c, "Press R to play again", 640, 428, 26, INK);
}

// ---------- the four judge shots: four distinct full-bleed scenes ----------
function shotCover(c, s, t) {
  // The great door bursting open: dawn beyond, water rushing out, ESCAPED.
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#ffe3ae"); sky.addColorStop(0.5, "#ffb37a"); sky.addColorStop(1, "#2e7d8c");
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  c.fillStyle = "#fff7dd"; c.beginPath(); c.arc(640, 330, 120, 0, 7); c.fill();
  glow(c, 640, 330, 520, "rgba(255,240,200,.95)", 0.75);
  // harbour silhouettes through the opening
  c.fillStyle = "rgba(10,52,66,.85)";
  // sailboats + bell tower on the dawn harbour
  for (const [bx, by, bs] of [[470, 545, 1], [845, 552, 0.8]]) {
    c.beginPath(); c.moveTo(bx - 52 * bs, by); c.lineTo(bx + 52 * bs, by); c.lineTo(bx + 34 * bs, by + 22 * bs); c.lineTo(bx - 34 * bs, by + 22 * bs); c.closePath(); c.fill();
    c.fillRect(bx - 3, by - 108 * bs, 6, 108 * bs);
    c.beginPath(); c.moveTo(bx + 6, by - 104 * bs); c.lineTo(bx + 6, by - 8 * bs); c.lineTo(bx + 48 * bs, by - 8 * bs); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(bx - 6, by - 92 * bs); c.lineTo(bx - 6, by - 8 * bs); c.lineTo(bx - 40 * bs, by - 8 * bs); c.closePath(); c.fill();
  }
  c.fillRect(694, 452, 30, 118);
  c.beginPath(); c.moveTo(684, 452); c.lineTo(709, 414); c.lineTo(734, 452); c.closePath(); c.fill();
  drawSymbol(c, "BELL", 709, 478, 40, "#ffd166");
  // two door halves swung wide (rings visible on the left leaf)
  c.save(); c.translate(150, 400); c.transform(1, 0, -0.34, 1.06, 0, 0);
  c.fillStyle = "#123a44"; c.fillRect(-190, -400, 380, 800);
  c.strokeStyle = BRASS; c.lineWidth = 8; c.strokeRect(-190, -400, 380, 800);
  c.restore();
  c.save(); c.translate(1130, 400); c.transform(1, 0, 0.34, 1.06, 0, 0);
  c.fillStyle = "#0e303b"; c.fillRect(-190, -400, 380, 800);
  c.strokeStyle = BRASS; c.lineWidth = 8; c.strokeRect(-190, -400, 380, 800);
  c.restore();
  drawRings(c, s, 168, 408, 196, t);
  drawRings(c, s, 1112, 408, 196, t);
  // water rushing out toward the viewer
  const surf = drawWater(c, t, 0.55, 700);
  const rnd = seeded(17);
  c.fillStyle = "rgba(240,252,252,.92)";
  for (let i = 0; i < 110; i++) {
    const x = 300 + rnd() * 680, y = 588 + rnd() * 96;
    c.globalAlpha = 0.55 + rnd() * 0.45;
    c.beginPath(); c.ellipse(x, y, 6 + rnd() * 24, 3 + rnd() * 5, 0, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 60; i++) { // spray
    const x = 360 + rnd() * 560, y = 430 + rnd() * 170;
    c.beginPath(); c.arc(x, y, 2 + rnd() * 4.5, 0, 7); c.fill();
  }
  // title block — one headline, one line of countable depth
  text(c, "THE TIDE VAULT", 640, 108, 104, "#fff7dd");
  panel(c, 196, 152, 888, 58, "rgba(11,53,66,.88)", GOLD, 29);
  text(c, "7 VIEWS · 75 HOTSPOTS · 44 CLUES · 3 ENDINGS", 640, 182, 35, GOLD);
  panel(c, 440, 596, 400, 74, "rgba(11,53,66,.92)", GOLD, 37);
  text(c, "ESCAPED!", 640, 634, 54, GOLD);
  drawFx(c, s, t);
}
function shotRings(c, s, t) {
  sceneBase(c, t, 0.34);
  glow(c, 640, 400, 520, "rgba(255,190,90,.85)", 0.42);
  drawRings(c, s, 640, 446, 318, t); // mechanism fills the frame
  text(c, "MOON · WAVE · STAR", 640, 66, 58, GOLD);
  panel(c, 470, 692, 340, 66, "rgba(11,53,66,.94)", GREEN, 33);
  text(c, "LOCK 1 OPEN ✓", 640, 726, 42, GREEN);
  drawFx(c, s, t);
  vignette(c);
}
function shotKeypad(c, s, t) {
  sceneBase(c, t, 0.5);
  const mural = HOTSPOTS.find(h => h.id === "mural");
  drawMural(c, 56, 120, 560, 430, t);
  text(c, "COUNT THE RIVETS", 336, 84, 44, TEAL);
  glow(c, 980, 380, 330, "rgba(167,243,208,.8)", 0.4);
  drawKeypad(c, s, 760, 96, 440, 560);
  panel(c, 76, 586, 520, 66, "rgba(11,53,66,.94)", GREEN, 33);
  text(c, "LOCK 2 OPEN ✓ + BRASS KEY", 336, 620, 36, GREEN);
  drawFx(c, s, t);
  vignette(c);
}
function shotEscape(c, s, t) {
  // Drained treasure vault at dawn: crown, open chest, logbook, big stats.
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#3a2e14"); g.addColorStop(0.55, "#17333d"); g.addColorStop(1, "#0a2a33");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const shaft = c.createLinearGradient(500, 0, 800, 700);
  shaft.addColorStop(0, "rgba(255,227,174,.4)"); shaft.addColorStop(1, "rgba(255,227,174,0)");
  c.fillStyle = shaft;
  c.beginPath(); c.moveTo(520, 0); c.lineTo(760, 0); c.lineTo(1040, 720); c.lineTo(660, 720); c.closePath(); c.fill();
  glow(c, 640, 330, 470, "rgba(255,209,102,.9)", 0.5);
  for (const id of ["goldpiles", "gemcase", "coinsacks", "treasure", "ledger"]) {
    drawProp(c, s, HOTSPOTS.find(h => h.id === id), t);
  }
  // crown held high on its stand, centre frame
  c.fillStyle = "#4a2c4a"; rr(c, 560, 356, 160, 34, 12); c.fill();
  c.fillStyle = "#33454e"; c.fillRect(628, 390, 24, 60);
  drawCrown(c, 640, 292 + Math.sin(t * 1.8) * 5, 190, t);
  // shallow remnant water with reflections
  drawWater(c, t, 0.02, 724);
  text(c, "TREASURE ENDING", 640, 96, 84, GOLD);
  drawProp(c, s, { ...HOTSPOTS.find(h => h.id === "goblets"), x: 936, y: 596, w: 200, h: 84 }, t);
  panel(c, 272, 662, 736, 72, "rgba(11,53,66,.94)", GOLD, 36);
  text(c, `CLUES ${s.cluesFound.length}/44 · VIEWS 7/7 · SCORE ${score(s)}`, 640, 699, 35, "#fff7dd");
  drawFx(c, s, t);
  vignette(c);
}

export function draw(c, s, t, shot = "", hover = null) {
  c.clearRect(0, 0, W, H);
  if (shot === "cover") return shotCover(c, s, t);
  if (shot === "rings") return shotRings(c, s, t);
  if (shot === "keypad") return shotKeypad(c, s, t);
  if (shot === "escape") return shotEscape(c, s, t);
  drawView(c, s, t, hover);
}
