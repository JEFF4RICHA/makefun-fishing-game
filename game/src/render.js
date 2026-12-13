// Emberfin Cove rendering: a dense sunset cross-section — sky, pier, water, reef.
// Warm sun and lantern against cool teal water; the fish are the heroes.
import { W, H, WATER_Y, GOAL_COINS, GOAL_CATCHES, RARITY_COLOR, UPGRADES, upgradeCost } from './config.js';
import { ROD_TIP, ANGLER, grade } from './world.js';
import { clamp } from './random.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function shadowText(ctx, s, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(20,10,40,0.55)'; ctx.fillText(s, x + 2, y + 3);
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

export function drawFish(ctx, f, t, scale = 1) {
  const sp = f.sp;
  const size = sp.size * scale;
  const wag = Math.sin(t * 7 + f.phase) * 0.16;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.dir, 1);
  ctx.rotate(wag * 0.35);
  if (sp.pattern === 'glow') {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, size * 0.95);
    g.addColorStop(0, 'rgba(255,190,80,0.5)'); g.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, size * 0.95, 0, Math.PI * 2); ctx.fill();
  }
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.42, 0);
  ctx.quadraticCurveTo(-size * 0.78, -size * 0.34 + wag * size * 0.3, -size * 0.72, -size * 0.05);
  ctx.quadraticCurveTo(-size * 0.8, size * 0.3 + wag * size * 0.3, -size * 0.42, size * 0.08);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -size * 0.32, 0, size * 0.32);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.55, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(size * 0.52, 0);
  ctx.quadraticCurveTo(size * 0.2, -size * 0.36, -size * 0.28, -size * 0.2);
  ctx.quadraticCurveTo(-size * 0.5, 0, -size * 0.28, size * 0.2);
  ctx.quadraticCurveTo(size * 0.2, size * 0.36, size * 0.52, 0);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  if (sp.pattern === 'bars') {
    ctx.fillStyle = 'rgba(90,30,20,0.35)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-size * 0.3 + i * size * 0.2, -size * 0.4, size * 0.09, size * 0.8);
  } else if (sp.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(-size * 0.5, -size * 0.07, size, size * 0.13);
  } else if (sp.pattern === 'spots' || sp.pattern === 'patch') {
    ctx.fillStyle = sp.pattern === 'patch' ? 'rgba(239,71,111,0.75)' : 'rgba(30,50,40,0.4)';
    const spots = [[-0.25, -0.12], [-0.02, 0.1], [0.18, -0.14], [0.05, -0.02], [-0.15, 0.16]];
    for (const [sx, sy] of spots) { ctx.beginPath(); ctx.arc(sx * size, sy * size, size * 0.09, 0, Math.PI * 2); ctx.fill(); }
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(180,110,0,0.45)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-size * 0.3 + i * size * 0.17, 0, size * 0.16, -1.1, 1.1); ctx.stroke(); }
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.moveTo(-size * 0.12, -size * 0.3); ctx.quadraticCurveTo(size * 0.08, -size * 0.52, size * 0.24, -size * 0.26); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(size * 0.08, size * 0.14); ctx.quadraticCurveTo(-size * 0.05, size * 0.42, size * 0.24, size * 0.3); ctx.closePath(); ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(size * 0.26, 0, size * 0.2, -1.15, 1.15); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(size * 0.36, -size * 0.09, size * 0.085, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202b'; ctx.beginPath(); ctx.arc(size * 0.39, -size * 0.09, size * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(size * 0.5, size * 0.05, size * 0.06, 0.4, 2.2); ctx.stroke();
  if (sp.id === 'ghost') {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(size * 0.3, -size * 0.28); ctx.quadraticCurveTo(size * 0.62, -size * 0.62, size * 0.78, -size * 0.4); ctx.stroke();
    const g2 = ctx.createRadialGradient(size * 0.78, -size * 0.4, 1, size * 0.78, -size * 0.4, 22);
    g2.addColorStop(0, 'rgba(190,250,255,0.95)'); g2.addColorStop(1, 'rgba(190,250,255,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(size * 0.78, -size * 0.4, 22, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSky(ctx, world) {
  const t = world.t;
  const dayK = clamp(world.dayLeft / 180, 0, 1); // 1 = early, 0 = dark
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, dayK > 0.4 ? '#3b2d6e' : '#241a4d');
  sky.addColorStop(0.45, '#9b3d6e');
  sky.addColorStop(0.78, '#ff7a45');
  sky.addColorStop(1, '#ffc65c');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATER_Y);
  // stars up top
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W; const y = (i * 67) % 130;
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // sun, sinking as the day runs out
  const sunX = 830; const sunY = 138 + (1 - dayK) * 96;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  glow.addColorStop(0, 'rgba(255,214,120,0.85)'); glow.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 280, sunY - 280, 560, 560);
  ctx.fillStyle = '#ffe3a3'; ctx.beginPath(); ctx.arc(sunX, sunY, 56, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(sunX, sunY + 8, 48, 0, Math.PI * 2); ctx.fill();
  // clouds, two parallax layers
  const cloud = (x, y, s, color) => {
    ctx.fillStyle = color;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.7, r * s * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    }
  };
  for (let i = 0; i < 6; i++) cloud(((i * 290 + t * 6) % (W + 260)) - 130, 52 + (i % 3) * 34, 0.8, 'rgba(90,50,110,0.55)');
  for (let i = 0; i < 5; i++) cloud(((i * 340 + 120 + t * 13) % (W + 300)) - 150, 118 + (i % 2) * 52, 1.05, 'rgba(255,150,110,0.5)');
  // birds
  ctx.strokeStyle = 'rgba(40,20,60,0.85)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 211 + t * (16 + i * 2)) % (W + 80)) - 40;
    const by = 74 + (i % 4) * 26 + Math.sin(t * 2 + i * 2) * 5;
    const flap = Math.sin(t * 9 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); ctx.stroke();
  }
  // far mountains + headland with lighthouse
  ctx.fillStyle = '#5b3566';
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (const [x, y] of [[0, 252], [150, 196], [300, 246], [470, 178], [640, 240], [800, 205], [960, 252], [1120, 214], [1280, 258]]) ctx.lineTo(x, y);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3d2450';
  ctx.beginPath(); ctx.moveTo(930, WATER_Y); ctx.lineTo(1006, 238); ctx.lineTo(1120, 262); ctx.lineTo(W, 292); ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  // lighthouse
  const lx = 962; const ly = 258;
  ctx.fillStyle = '#f4ead8'; ctx.fillRect(lx - 13, ly - 86, 26, 86);
  ctx.fillStyle = '#e4572e'; ctx.fillRect(lx - 13, ly - 66, 26, 16); ctx.fillRect(lx - 13, ly - 34, 26, 16);
  ctx.fillStyle = '#2b2135'; ctx.fillRect(lx - 16, ly - 102, 32, 18);
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(lx, ly - 93, 7, 0, Math.PI * 2); ctx.fill();
  const beamA = Math.sin(t * 0.55) * 0.5;
  ctx.save(); ctx.translate(lx, ly - 93); ctx.rotate(beamA);
  const beam = ctx.createLinearGradient(0, 0, -340, 0);
  beam.addColorStop(0, 'rgba(255,233,168,0.5)'); beam.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-340, -34); ctx.lineTo(-340, 34); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawWater(ctx, world) {
  const t = world.t;
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, '#1b7f8c'); grad.addColorStop(0.35, '#14616e');
  grad.addColorStop(0.75, '#0d4258'); grad.addColorStop(1, '#082c42');
  ctx.fillStyle = grad; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun path sparkles
  for (let i = 0; i < 90; i++) {
    const y = WATER_Y + 8 + ((i * 53) % 210);
    const spread = 26 + (y - WATER_Y) * 0.55;
    const x = 830 + Math.sin(i * 12.9898) * spread + Math.sin(t * 2.4 + i * 1.3) * 9;
    ctx.fillStyle = `rgba(255,${190 + (i % 40)},110,${0.16 + 0.3 * Math.abs(Math.sin(t * 3 + i))})`;
    ctx.fillRect(x, y, 14 + (i % 5) * 5, 2.4);
  }
  // god rays
  ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = '#bff3ff';
  for (let i = 0; i < 6; i++) {
    const x = 420 + i * 150 + Math.sin(t * 0.4 + i) * 18;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 54, WATER_Y); ctx.lineTo(x + 150, H); ctx.lineTo(x + 40, H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // surface waves
  ctx.strokeStyle = 'rgba(210,250,255,0.75)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 14) {
    const y = WATER_Y + Math.sin(x * 0.045 + t * 3.1) * 3.2 + Math.sin(x * 0.013 - t * 1.7) * 2.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // sandy floor, rocks, coral, seaweed
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 688 + Math.sin(x * 0.01) * 9);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,85,45,0.5)';
  for (let i = 0; i < 26; i++) ctx.fillRect((i * 197) % W, 694 + (i * 31) % 20, 9, 3);
  const rock = (x, y, s, c) => {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x - s, y); ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.85, x, y - s * 0.7);
    ctx.quadraticCurveTo(x + s * 0.7, y - s * 0.95, x + s, y); ctx.closePath(); ctx.fill();
  };
  rock(430, 700, 64, '#37505e'); rock(760, 706, 86, '#2c4453'); rock(1080, 700, 72, '#37505e'); rock(590, 712, 44, '#2c4453');
  // coral fans
  for (const [cx, cy, c] of [[468, 676, '#ff7a9e'], [820, 682, '#ff9e5e'], [1120, 676, '#c77dff'], [640, 690, '#ff7a9e']]) {
    ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + i * 9, cy - 24, cx + i * 17, cy - 42 - Math.abs(i) * -4 + Math.sin(t * 1.6 + i) * 3);
      ctx.stroke();
    }
  }
  // seaweed
  for (let i = 0; i < 16; i++) {
    const x = 356 + i * 58 + (i % 3) * 13;
    const hgt = 56 + (i % 5) * 17;
    ctx.strokeStyle = i % 2 ? '#2e9e6b' : '#1f7a54'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 706);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.3 + i * 1.9) * 13, 706 - hgt * 0.55, x + Math.sin(t * 1.3 + i * 1.9 + 0.8) * 19, 706 - hgt);
    ctx.stroke();
  }
  // starfish + shells
  for (const [sx, sy] of [[520, 700], [940, 704], [700, 712]]) {
    ctx.fillStyle = '#ff9e5e';
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(sx);
    for (let i = 0; i < 5; i++) { ctx.rotate((Math.PI * 2) / 5); ctx.beginPath(); ctx.ellipse(0, -9, 4.4, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  // bubbles + jellyfish
  ctx.strokeStyle = 'rgba(220,250,255,0.65)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 34; i++) {
    const x = 360 + ((i * 167) % 880);
    const y = H - 30 - ((t * (16 + (i % 5) * 6) + i * 97) % 350);
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 2 + i) * 4, y, 2 + (i % 4), 0, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const jx = 980 + i * 96 + Math.sin(t * 0.5 + i * 2) * 16;
    const jy = 420 + i * 66 + Math.sin(t * 0.9 + i) * 12;
    ctx.fillStyle = 'rgba(255,170,220,0.5)';
    ctx.beginPath(); ctx.arc(jx, jy, 17, Math.PI, 0); ctx.quadraticCurveTo(jx + 17, jy + 10, jx, jy + 8);
    ctx.quadraticCurveTo(jx - 17, jy + 10, jx - 17, jy); ctx.fill();
    ctx.strokeStyle = 'rgba(255,170,220,0.55)'; ctx.lineWidth = 2;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.moveTo(jx + k * 8, jy + 8);
      ctx.quadraticCurveTo(jx + k * 12 + Math.sin(t * 3 + k) * 4, jy + 26, jx + k * 8, jy + 42); ctx.stroke();
    }
  }
}

function drawPier(ctx, world) {
  const t = world.t;
  // posts into the water
  ctx.fillStyle = '#4a3226';
  for (const x of [36, 150, 262, 322]) ctx.fillRect(x, 300, 17, 210);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (const x of [36, 150, 262, 322]) ctx.fillRect(x, WATER_Y + 26, 17, 150);
  // deck planks
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? '#8a5a38' : '#7a4e30';
    ctx.fillRect(i * 30, 292, 28, 15);
  }
  ctx.fillStyle = '#5d3b22'; ctx.fillRect(0, 307, 360, 9);
  // crates, barrel, bucket of fish
  ctx.fillStyle = '#a06a3c'; ctx.fillRect(28, 248, 46, 44); ctx.fillRect(38, 212, 40, 36);
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 3;
  ctx.strokeRect(28, 248, 46, 44); ctx.strokeRect(38, 212, 40, 36);
  ctx.beginPath(); ctx.moveTo(28, 248); ctx.lineTo(74, 292); ctx.moveTo(74, 248); ctx.lineTo(28, 292); ctx.stroke();
  ctx.fillStyle = '#7a4e30'; ctx.beginPath(); ctx.ellipse(112, 270, 19, 23, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3226'; ctx.beginPath(); ctx.ellipse(112, 258, 19, 6, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(112, 282, 19, 6, 0, 0, Math.PI * 2); ctx.stroke();
  // bucket
  ctx.fillStyle = '#b8c4cc'; ctx.beginPath(); ctx.moveTo(288, 262); ctx.lineTo(330, 262); ctx.lineTo(324, 292); ctx.lineTo(294, 292); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8fa3ad'; ctx.fillRect(288, 262, 42, 6);
  if (world.catches > 0) {
    const tail = world.log[0];
    if (tail) drawFish(ctx, { sp: tail.sp, x: 309, y: 256, dir: 1, phase: 1 }, t, 0.42);
  }
  // lantern post with warm glow
  ctx.fillStyle = '#3a2a20'; ctx.fillRect(160, 176, 7, 118);
  ctx.fillRect(160, 176, 34, 6);
  const flick = 0.85 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23) * 0.05;
  const lg = ctx.createRadialGradient(190, 196, 4, 190, 196, 96 * flick);
  lg.addColorStop(0, 'rgba(255,205,110,0.75)'); lg.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = lg; ctx.fillRect(84, 90, 212, 212);
  ctx.fillStyle = '#2b2135'; rr(ctx, 178, 182, 24, 30, 4); ctx.fill();
  ctx.fillStyle = '#ffd98a'; rr(ctx, 182, 187, 16, 20, 3); ctx.fill();
  // cat watching the water
  ctx.fillStyle = '#2e2438';
  ctx.beginPath(); ctx.ellipse(96, 284, 17, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(112, 274, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(106, 268); ctx.lineTo(104, 258); ctx.lineTo(111, 264); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(114, 266); ctx.lineTo(117, 257); ctx.lineTo(120, 266); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2e2438'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(80, 286); ctx.quadraticCurveTo(64, 278 + Math.sin(t * 2.4) * 5, 68, 264); ctx.stroke();
}

function drawAngler(ctx, world) {
  const t = world.t;
  const bob = Math.sin(t * 1.8) * 1.6;
  const x = ANGLER.x; const y = 292 + bob;
  // legs + boots
  ctx.strokeStyle = '#31435c'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 4, y - 44); ctx.lineTo(x - 14, y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y - 44); ctx.lineTo(x + 20, y - 2); ctx.stroke();
  ctx.fillStyle = '#22202c'; ctx.fillRect(x - 26, y - 6, 20, 7); ctx.fillRect(x + 12, y - 6, 22, 7);
  // coat (warm red against the cool water)
  ctx.fillStyle = '#d64533';
  ctx.beginPath();
  ctx.moveTo(x - 19, y - 42); ctx.quadraticCurveTo(x - 24, y - 92, x - 6, y - 104);
  ctx.lineTo(x + 18, y - 102); ctx.quadraticCurveTo(x + 28, y - 70, x + 22, y - 42);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b23424'; ctx.fillRect(x - 19, y - 52, 42, 9);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 3, y - 52, 9, 9);
  // scarf
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.ellipse(x + 5, y - 102, 15, 7, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 8, y - 100);
  ctx.quadraticCurveTo(x - 30 - Math.sin(t * 3) * 5, y - 88, x - 26, y - 68);
  ctx.lineTo(x - 14, y - 72); ctx.quadraticCurveTo(x - 16, y - 88, x - 2, y - 94); ctx.closePath(); ctx.fill();
  // head + hat
  ctx.fillStyle = '#f2b98a'; ctx.beginPath(); ctx.arc(x + 6, y - 118, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e4525'; ctx.beginPath(); ctx.arc(x + 13, y - 116, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a38';
  ctx.beginPath(); ctx.ellipse(x + 6, y - 129, 27, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 6, y - 130, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#d64533'; ctx.fillRect(x - 9, y - 133, 30, 5);
  // arms to the rod grip
  const grip = { x: x + 44, y: y - 78 };
  ctx.strokeStyle = '#d64533'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + 14, y - 94); ctx.quadraticCurveTo(x + 34, y - 84, grip.x, grip.y); ctx.stroke();
  ctx.fillStyle = '#f2b98a'; ctx.beginPath(); ctx.arc(grip.x, grip.y, 6.5, 0, Math.PI * 2); ctx.fill();
  // rod: bends with tension / charge
  const bend = world.mode === 'reel' ? world.tension * 0.55 : world.mode === 'charge' ? world.power * 26 : 6;
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + bob + bend * 0.35 };
  ctx.strokeStyle = '#5d3b22'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 30, y - 66);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2, (grip.y + tip.y) / 2 - 14 + bend * 0.4, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2, (grip.y + tip.y) / 2 - 12 + bend * 0.4, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#31435c'; ctx.beginPath(); ctx.arc(grip.x - 4, grip.y + 11, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8c4cc'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(grip.x - 4, grip.y + 11, 6, t * (world.mode === 'reel' ? 9 : 0.6), t * (world.mode === 'reel' ? 9 : 0.6) + 4.4); ctx.stroke();
  return tip;
}

function drawLineAndBobber(ctx, world, tip) {
  const t = world.t;
  let target = null;
  if (world.mode === 'reel' && world.hookedFish) target = { x: world.hookedFish.x - 34, y: world.hookedFish.y - 6 };
  else if (world.bobber) target = world.bobber;
  else if (world.mode === 'aim' || world.mode === 'charge' || world.mode === 'title') {
    target = { x: tip.x + 26, y: tip.y + 62 + Math.sin(t * 2.2) * 5 };
  }
  if (!target) return;
  const sag = world.mode === 'reel' ? 4 : 34;
  ctx.strokeStyle = world.mode === 'reel' && world.tension > 78 ? '#ff5d5d' : 'rgba(245,250,255,0.92)';
  ctx.lineWidth = world.mode === 'reel' ? 2.4 : 1.7;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
  if (world.bobber && world.mode !== 'reel') {
    const b = world.bobber;
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(b.x, b.y - 3, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f8f9fa'; ctx.beginPath(); ctx.arc(b.x, b.y - 3, 8, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#22202c'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(b.x, b.y - 3, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.fillRect(b.x - 1.6, b.y - 17, 3.2, 8);
    // lure under the surface
    ctx.strokeStyle = 'rgba(245,250,255,0.55)'; ctx.lineWidth = 1.3;
    const lureY = WATER_Y + 26 + world.lureDepth * 110;
    ctx.beginPath(); ctx.moveTo(b.x, b.y + 4); ctx.lineTo(b.x + Math.sin(t * 2.6) * 5, lureY); ctx.stroke();
    ctx.fillStyle = world.upgrades.bait > 0 ? '#ffe66d' : '#ffb703';
    ctx.beginPath(); ctx.ellipse(b.x + Math.sin(t * 2.6) * 5, lureY + 5, 4, 8, 0.4, 0, Math.PI * 2); ctx.fill();
    if (world.mode === 'bite') {
      const pulse = 1 + Math.sin(t * 18) * 0.16;
      ctx.save(); ctx.translate(b.x, b.y - 52); ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9e2b25'; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, '!', 0, 1, 30, '#9e2b25', 'center', 900);
      ctx.restore();
    }
  }
  // aim guide while charging
  if (world.mode === 'aim' || world.mode === 'charge') {
    const p = world.mode === 'charge' ? world.power : 0.35;
    ctx.save(); ctx.setLineDash([3, 9]); ctx.strokeStyle = 'rgba(255,240,200,0.65)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 22; i++) {
      const k = i / 22;
      const tx = clamp(tip.x + (190 + (0.25 + p * 0.75) * 760) * 0.92 + 60, 430, W - 70);
      const x = tip.x + (tx - tip.x) * k;
      const y = tip.y + (WATER_Y + 6 - tip.y) * k - Math.sin(k * Math.PI) * (120 + p * 130);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.restore();
  }
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(16,18,44,0.72)'; rr(ctx, 14, 12, 618, 54, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 1.6; rr(ctx, 14, 12, 618, 54, 14); ctx.stroke();
  text(ctx, 'EMBERFIN COVE', 30, 39, 21, '#ffd166', 'left', 900);
  const mins = Math.floor(world.dayLeft / 60); const secs = Math.floor(world.dayLeft % 60);
  text(ctx, `☀ ${mins}:${String(secs).padStart(2, '0')}`, 252, 39, 21, world.dayLeft < 30 ? '#ff8a7a' : '#fff3d6', 'left', 900);
  text(ctx, `● ${world.coins}`, 356, 39, 21, '#ffe66d', 'left', 900);
  text(ctx, `🐟 ${world.catches}/${GOAL_CATCHES}`, 448, 39, 20, '#cfe8d8', 'left', 900);
  if (world.combo >= 2) text(ctx, `COMBO x${world.combo}`, 540, 39, 17, '#ff9e5e', 'left', 900);
  // quota bar
  ctx.fillStyle = 'rgba(16,18,44,0.72)'; rr(ctx, 14, 74, 618, 30, 10); ctx.fill();
  text(ctx, `Quota ${world.earned}/${GOAL_COINS} coins`, 28, 89, 15, '#e8f4ff', 'left', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 208, 81, 330, 15, 7); ctx.fill();
  const k = clamp(world.earned / GOAL_COINS, 0, 1);
  const bg = ctx.createLinearGradient(208, 0, 538, 0);
  bg.addColorStop(0, '#ff9e5e'); bg.addColorStop(1, '#ffd60a');
  ctx.fillStyle = bg; if (k > 0) { rr(ctx, 208, 81, 330 * k, 15, 7); ctx.fill(); }
  text(ctx, world.earned >= GOAL_COINS ? 'QUOTA MET!' : `${Math.round(k * 100)}%`, 552, 89, 15, '#ffd166', 'left', 900);
  // catch log panel
  ctx.fillStyle = 'rgba(10,26,44,0.74)'; rr(ctx, W - 252, 12, 238, 196, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,255,0.4)'; rr(ctx, W - 252, 12, 238, 196, 14); ctx.stroke();
  text(ctx, 'CATCH LOG', W - 236, 34, 16, '#8ce8ff', 'left', 900);
  text(ctx, 'B shop', W - 30, 34, 14, '#ffd166', 'right', 800);
  if (world.log.length === 0) {
    text(ctx, 'Nothing yet —', W - 236, 66, 15, '#bcd8e8');
    text(ctx, 'the cove is waiting.', W - 236, 88, 15, '#bcd8e8');
  }
  world.log.slice(0, 6).forEach((e, i) => {
    const y = 62 + i * 24;
    ctx.fillStyle = RARITY_COLOR[e.rarity];
    ctx.beginPath(); ctx.arc(W - 228, y, 5, 0, Math.PI * 2); ctx.fill();
    text(ctx, e.name.length > 13 ? e.name.slice(0, 13) : e.name, W - 216, y, 14, '#f2f8ff', 'left', 800);
    text(ctx, `${e.weight.toFixed(1)}kg · ${e.value}c`, W - 30, y, 14, '#ffe9a8', 'right', 800);
  });
  // message + controls
  ctx.fillStyle = 'rgba(16,18,44,0.66)'; rr(ctx, 330, H - 46, 620, 34, 12); ctx.fill();
  text(ctx, world.message, W / 2, H - 29, 17, '#fff3d6', 'center', 800);
  text(ctx, '←→ aim · HOLD cast & reel · B shop · M mute', W - 16, H - 62, 13, 'rgba(230,245,255,0.85)', 'right', 700);
  if (world.toast) shadowText(ctx, world.toast, W / 2, 132, 26, '#ffe66d', 'center', 900);
}

function drawMeters(ctx, world) {
  if (world.mode === 'charge') {
    ctx.fillStyle = 'rgba(16,18,44,0.78)'; rr(ctx, 440, 596, 400, 44, 12); ctx.fill();
    text(ctx, 'CAST POWER', 640, 610, 15, '#ffd166', 'center', 900);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, 462, 620, 356, 13, 6); ctx.fill();
    const g = ctx.createLinearGradient(462, 0, 818, 0);
    g.addColorStop(0, '#7bf1a8'); g.addColorStop(0.7, '#ffd60a'); g.addColorStop(1, '#ff5400');
    ctx.fillStyle = g; rr(ctx, 462, 620, 356 * world.power, 13, 6); ctx.fill();
  }
  if (world.mode === 'reel' && world.hookedFish) {
    const sp = world.hookedFish.sp;
    ctx.fillStyle = 'rgba(16,18,44,0.8)'; rr(ctx, 390, 552, 500, 88, 14); ctx.fill();
    ctx.strokeStyle = RARITY_COLOR[sp.rarity]; ctx.lineWidth = 2; rr(ctx, 390, 552, 500, 88, 14); ctx.stroke();
    text(ctx, `${sp.name} — ${world.surge > 0.4 ? 'IT SURGES!' : 'reel it in'}`, 640, 572, 19, '#fff3d6', 'center', 900);
    text(ctx, 'TENSION', 420, 600, 14, '#ffb3a7', 'left', 900);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, 500, 592, 330, 15, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,60,60,0.55)'; rr(ctx, 500 + 330 * 0.78, 592, 330 * 0.22, 15, 7); ctx.fill();
    const tk = clamp(world.tension / 100, 0, 1);
    ctx.fillStyle = world.tension > 78 ? '#ff4040' : world.tension > 55 ? '#ffb703' : '#7bf1a8';
    rr(ctx, 500, 592, 330 * tk, 15, 7); ctx.fill();
    text(ctx, 'DISTANCE', 420, 624, 14, '#8ce8ff', 'left', 900);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, 500, 616, 330, 13, 6); ctx.fill();
    ctx.fillStyle = '#4cc9f0';
    rr(ctx, 500, 616, 330 * clamp(1 - world.reelDist / world.reelMax, 0, 1), 13, 6); ctx.fill();
  }
}

function drawBanner(ctx, world) {
  if (!world.banner) return;
  const b = world.banner;
  const pop = clamp(b.t / 0.22, 0, 1);
  ctx.save(); ctx.translate(W / 2, 196); ctx.scale(0.8 + pop * 0.2, 0.8 + pop * 0.2);
  ctx.fillStyle = 'rgba(14,20,48,0.92)'; rr(ctx, -300, -86, 600, 172, 20); ctx.fill();
  ctx.strokeStyle = RARITY_COLOR[b.rarity]; ctx.lineWidth = 4; rr(ctx, -300, -86, 600, 172, 20); ctx.stroke();
  text(ctx, b.rarity.toUpperCase() + ' CATCH!', 0, -58, 19, RARITY_COLOR[b.rarity], 'center', 900);
  drawFish(ctx, { sp: b.sp, x: -178, y: 8, dir: 1, phase: 2 }, world.t, 1.25);
  shadowText(ctx, b.name, 44, -14, 36, '#ffffff', 'center', 900);
  text(ctx, `${b.weight.toFixed(2)} kg`, 44, 24, 22, '#cfe8ff', 'center', 800);
  text(ctx, `+${b.value} coins${b.comboBonus ? `  (combo +${b.comboBonus})` : ''}`, 44, 58, 23, '#ffe66d', 'center', 900);
  ctx.restore();
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(18,12,44,0.42)'; ctx.fillRect(0, 0, W, H);
  shadowText(ctx, 'EMBERFIN COVE', W / 2, 120, 76, '#ffd166', 'center', 900);
  shadowText(ctx, 'One sunset. One pier. One quota to beat before dark.', W / 2, 172, 24, '#fff3d6', 'center', 800);
  ctx.fillStyle = 'rgba(14,20,48,0.88)'; rr(ctx, 390, 206, 500, 196, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 2; rr(ctx, 390, 206, 500, 196, 18); ctx.stroke();
  const lines = [
    'HOLD to charge — release to cast far & deep',
    'Strike the instant the ! appears',
    'HOLD to reel, ease off when it surges',
    'Deep water hides the Emberfin (450c)',
    `Goal: earn ${GOAL_COINS} coins + ${GOAL_CATCHES} catches in 3:00`,
  ];
  lines.forEach((s, i) => text(ctx, s, W / 2, 240 + i * 32, 19, i === 4 ? '#ffe66d' : '#e8f4ff', 'center', 800));
  const pulse = 1 + Math.sin(world.t * 4) * 0.04;
  ctx.save(); ctx.translate(W / 2, 462); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ff7a45'; rr(ctx, -190, -30, 380, 60, 16); ctx.fill();
  text(ctx, 'CLICK / SPACE TO FISH', 0, 1, 24, '#ffffff', 'center', 900);
  ctx.restore();
}

function drawShop(ctx, world) {
  ctx.fillStyle = 'rgba(10,14,38,0.72)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(16,24,56,0.96)'; rr(ctx, 290, 128, 700, 430, 22); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; rr(ctx, 290, 128, 700, 430, 22); ctx.stroke();
  shadowText(ctx, 'PIER SHOP', W / 2, 172, 40, '#ffd166', 'center', 900);
  text(ctx, `You have ${world.coins} coins — the clock is paused`, W / 2, 208, 19, '#cfe8ff', 'center', 800);
  UPGRADES.forEach((up, i) => {
    const y = 244 + i * 92;
    const level = world.upgrades[up.id];
    const cost = level >= 5 ? null : upgradeCost(level, up.base);
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; rr(ctx, 336, y, 608, 76, 14); ctx.fill();
    text(ctx, `${i + 1}. ${up.name}`, 362, y + 24, 23, '#ffffff', 'left', 900);
    text(ctx, up.desc, 362, y + 52, 17, '#bcd8e8', 'left', 700);
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = k < level ? '#ffd60a' : 'rgba(255,255,255,0.2)';
      ctx.beginPath(); ctx.arc(690 + k * 24, y + 38, 8, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, cost == null ? 'MAX' : `${cost}c`, 916, y + 38, 24, cost != null && world.coins >= cost ? '#7bf1a8' : '#ff9e8a', 'right', 900);
  });
  text(ctx, 'Press 1 / 2 / 3 to buy · B or ESC to fish again', W / 2, 532, 18, '#fff3d6', 'center', 800);
  if (world.toast) text(ctx, world.toast, W / 2, 96, 24, '#ffe66d', 'center', 900);
}

function drawEnd(ctx, world) {
  const g = grade(world);
  ctx.fillStyle = 'rgba(8,10,34,0.62)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(16,24,56,0.96)'; rr(ctx, 330, 92, 620, 520, 24); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; rr(ctx, 330, 92, 620, 520, 24); ctx.stroke();
  shadowText(ctx, 'THE SUN HAS SET', W / 2, 140, 38, '#ffd166', 'center', 900);
  text(ctx, g.title, W / 2, 182, 23, '#fff3d6', 'center', 800);
  ctx.fillStyle = g.letter === 'S' || g.letter === 'A' ? '#ffd60a' : '#8ce8ff';
  ctx.beginPath(); ctx.arc(W / 2, 262, 52, 0, Math.PI * 2); ctx.fill();
  text(ctx, g.letter, W / 2, 264, 58, '#241a4d', 'center', 900);
  const rows = [
    ['Coins earned', `${world.earned} / ${GOAL_COINS}`],
    ['Catches', `${world.catches} / ${GOAL_CATCHES}`],
    ['Hooked / escaped', `${world.hooked} / ${world.escaped}`],
    ['Best catch', world.best ? `${world.best.name} · ${world.best.value}c` : '—'],
    ['Score', String(g.score)],
  ];
  rows.forEach(([a, b], i) => {
    const y = 352 + i * 38;
    text(ctx, a, 430, y, 20, '#bcd8e8', 'left', 800);
    text(ctx, b, 850, y, 20, '#ffffff', 'right', 900);
  });
  if (world.best) drawFish(ctx, { sp: world.best.sp, x: W / 2, y: 566, dir: 1, phase: 3 }, world.t, 0.9);
  text(ctx, 'Press R to fish another sunset', W / 2, 592, 18, '#ffe66d', 'center', 900);
}

export function render(ctx, world) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, world);
  drawWater(ctx, world);
  // fish behind pier posts, sorted big-last for depth
  const sorted = [...world.fish].sort((a, b) => a.sp.size - b.sp.size);
  for (const f of sorted) if (f.state !== 'caught') drawFish(ctx, f, world.t, f.state === 'hooked' ? 1.45 : 1);
  // ripples + particles
  for (const r of world.ripples) {
    ctx.strokeStyle = `rgba(220,250,255,${0.55 * r.life})`; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 1.7, r.r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawPier(ctx, world);
  const tip = drawAngler(ctx, world);
  drawLineAndBobber(ctx, world, tip);
  for (const p of world.particles) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (world.mode !== 'title') drawHud(ctx, world);
  drawMeters(ctx, world);
  drawBanner(ctx, world);
  if (world.mode === 'title') drawTitle(ctx, world);
  if (world.mode === 'shop') drawShop(ctx, world);
  if (world.mode === 'end') drawEnd(ctx, world);
}
