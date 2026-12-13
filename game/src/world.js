// Emberfin Cove state machine: aim -> cast -> wait -> bite -> reel -> caught.
// A 3-minute sunset. Earn the quota before dark; spend coins at the pier shop.
import { W, WATER_Y, DAY_SECONDS, GOAL_COINS, GOAL_CATCHES, SPECIES, UPGRADES, upgradeCost } from './config.js';
import { makeRng, range, clamp } from './random.js';
import { sfx } from './audio.js';

export const ROD_TIP = { x: 356, y: 148 };
export const ANGLER = { x: 228, y: 300 };

export function createWorld(seed = 1) {
  const rng = makeRng(seed * 7919 + 13);
  const world = {
    rng, t: 0, mode: 'title', // title aim charge cast wait bite reel caught shop end
    dayLeft: DAY_SECONDS, coins: 0, earned: 0, catches: 0, casts: 0, hooked: 0, escaped: 0,
    aimAngle: -0.62, power: 0, charging: false,
    bobber: null, lureDepth: 0, biteTimer: 0, biteWindow: 0, hookedFish: null,
    tension: 0, reelDist: 0, reelMax: 1, surge: 0, surgeTimer: 0,
    fish: [], particles: [], ripples: [], log: [], banner: null, toast: '',
    upgrades: { rod: 0, bait: 0, line: 0 }, shopFrom: 'aim',
    best: null, combo: 0, message: 'Hold to charge, release to cast',
  };
  for (let i = 0; i < 20; i++) world.fish.push(spawnFish(world, true));
  return world;
}

function weightedSpecies(world, depthBias) {
  const bait = world.upgrades.bait;
  let total = 0;
  const weights = SPECIES.map((sp) => {
    const rarityW = { common: 30, uncommon: 16, rare: 7, epic: 2.6, legendary: 0.8 }[sp.rarity];
    const rareBoost = 1 + bait * (sp.rarity === 'common' ? 0 : 0.45);
    const depthFit = depthBias == null ? 1 : Math.max(0.15, 1.6 - Math.abs(sp.depth - depthBias) * 2.2);
    const w = rarityW * rareBoost * depthFit;
    total += w; return w;
  });
  let roll = world.rng() * total;
  for (let i = 0; i < SPECIES.length; i++) { roll -= weights[i]; if (roll <= 0) return SPECIES[i]; }
  return SPECIES[0];
}

export function spawnFish(world, anywhere = false) {
  const sp = weightedSpecies(world, null);
  const dir = world.rng() < 0.5 ? 1 : -1;
  const y = WATER_Y + 46 + sp.depth * 300 + range(world.rng, -22, 22);
  return {
    sp, x: anywhere ? range(world.rng, 360, W - 60) : (dir > 0 ? 330 : W - 40),
    y: clamp(y, WATER_Y + 34, 668), dir, speed: range(world.rng, 14, 34) * (1.6 - sp.size / 90),
    phase: range(world.rng, 0, Math.PI * 2), state: 'swim', weight: 0,
  };
}

function splash(world, x, y, n, color) {
  for (let i = 0; i < n; i++) {
    world.particles.push({
      x, y, vx: range(world.rng, -70, 70), vy: range(world.rng, -190, -40),
      life: range(world.rng, 0.35, 0.8), max: 0.8, r: range(world.rng, 1.6, 4.2), color: color || '#dff6ff',
    });
  }
  world.ripples.push({ x, y: WATER_Y + 4, r: 6, life: 1 });
}

export function startDay(world) {
  world.mode = 'aim'; world.message = 'Hold SPACE / mouse to charge your cast';
}

export function beginCharge(world) {
  if (world.mode !== 'aim') return;
  world.mode = 'charge'; world.power = 0; world.charging = true;
}

export function releaseCast(world) {
  if (world.mode !== 'charge') return;
  world.charging = false; world.casts++;
  const p = 0.25 + world.power * 0.75;
  const dist = 190 + p * 760;
  const tx = clamp(ROD_TIP.x + Math.cos(world.aimAngle + 0.62) * dist * 0.92 + dist * 0.28, 430, W - 70);
  world.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, tx, ty: WATER_Y + 6, t: 0, dur: 0.55 + p * 0.45, sx: ROD_TIP.x, sy: ROD_TIP.y, arc: 120 + p * 150 };
  world.mode = 'cast'; world.message = 'Cast away…';
  sfx.cast();
}

export function pressAction(world) {
  // One button does the contextual thing: hook on bite, reel while held.
  if (world.mode === 'title') { startDay(world); return; }
  if (world.mode === 'bite') {
    const fish = world.hookedFish;
    if (fish) {
      fish.state = 'hooked'; world.hooked++;
      world.reelMax = Math.max(140, (fish.x - ANGLER.x) * 0.52);
      world.reelDist = world.reelMax;
      world.tension = 34; world.surge = 0; world.surgeTimer = range(world.rng, 0.8, 1.6);
      world.mode = 'reel'; world.message = 'Hold to reel — keep tension out of the red!';
      splash(world, fish.x, WATER_Y + 4, 26);
      sfx.hook();
    }
    return;
  }
  if (world.mode === 'wait') {
    world.toast = 'Too soon! Wait for the !'; world.combo = 0;
    endCast(world, 'aim');
    return;
  }
  if (world.mode === 'caught') { world.banner = null; world.mode = 'aim'; world.message = 'Cast again — the light is fading'; }
}

function endCast(world, next) {
  if (world.hookedFish && world.hookedFish.state !== 'caught') {
    world.hookedFish.state = 'swim';
  }
  world.hookedFish = null; world.bobber = null; world.mode = next;
}

function landCatch(world) {
  const fish = world.hookedFish;
  const sp = fish.sp;
  const weight = range(world.rng, sp.weight[0], sp.weight[1]);
  const value = Math.round(sp.value * (0.7 + (weight - sp.weight[0]) / Math.max(0.01, sp.weight[1] - sp.weight[0]) * 0.9));
  fish.state = 'caught'; fish.weight = weight;
  world.catches++; world.combo++;
  const comboBonus = world.combo >= 3 ? Math.round(value * 0.15) : 0;
  world.coins += value + comboBonus; world.earned += value + comboBonus;
  const entry = { name: sp.name, rarity: sp.rarity, weight, value: value + comboBonus, sp };
  world.log.unshift(entry);
  if (!world.best || value > world.best.value) world.best = entry;
  world.banner = { ...entry, combo: world.combo, comboBonus, t: 0 };
  world.mode = 'caught'; world.bobber = null;
  splash(world, ANGLER.x + 90, WATER_Y + 2, 40, '#ffe9a8');
  if (sp.rarity === 'epic' || sp.rarity === 'legendary') sfx.rare(); else sfx.coin();
  // replace the caught fish with a fresh swimmer
  const idx = world.fish.indexOf(fish);
  if (idx >= 0) world.fish[idx] = spawnFish(world);
  world.hookedFish = null;
}

export function buyUpgrade(world, i) {
  const up = UPGRADES[i];
  const level = world.upgrades[up.id];
  if (level >= 5) { world.toast = 'Max level'; return false; }
  const cost = upgradeCost(level, up.base);
  if (world.coins < cost) { world.toast = 'Not enough coins'; return false; }
  world.coins -= cost; world.upgrades[up.id]++;
  world.toast = `${up.name} Lv${world.upgrades[up.id]}!`;
  sfx.buy();
  return true;
}

export function grade(world) {
  const score = world.earned + world.catches * 25;
  if (world.earned >= GOAL_COINS && world.catches >= GOAL_CATCHES) return { letter: 'S', score, title: 'Legend of Emberfin Cove' };
  if (world.earned >= GOAL_COINS) return { letter: 'A', score, title: 'Quota smashed' };
  if (world.earned >= GOAL_COINS * 0.65) return { letter: 'B', score, title: 'A fine evening' };
  if (world.earned >= GOAL_COINS * 0.35) return { letter: 'C', score, title: 'Supper is sorted' };
  return { letter: 'D', score, title: 'The fish win tonight' };
}

export function update(world, dt, input) {
  world.t += dt;
  // particles + ripples always drift
  for (const p of world.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const r of world.ripples) { r.r += 46 * dt; r.life -= dt * 0.8; }
  world.ripples = world.ripples.filter((r) => r.life > 0);

  // fish swim
  for (const f of world.fish) {
    if (f.state === 'hooked') continue;
    if (f.state === 'curious' && world.bobber) {
      const tx = world.bobber.x; const ty = WATER_Y + 26 + world.lureDepth * 120;
      f.x += clamp(tx - f.x, -1, 1) * 90 * dt;
      f.y += clamp(ty - f.y, -1, 1) * 55 * dt;
      f.dir = tx >= f.x ? 1 : -1;
      continue;
    }
    f.x += f.dir * f.speed * dt;
    f.y += Math.sin(world.t * 1.7 + f.phase) * 7 * dt;
    if (f.x > W - 36) f.dir = -1;
    if (f.x < 344) f.dir = 1;
  }

  if (world.mode === 'title' || world.mode === 'end') return;
  if (world.mode === 'shop') return;

  world.dayLeft -= dt;
  if (world.dayLeft <= 0) {
    world.dayLeft = 0; world.mode = 'end'; world.banner = null;
    return;
  }

  if (world.mode === 'aim') {
    if (input.aimX != null) {
      const dx = input.aimX - ROD_TIP.x;
      world.aimAngle = clamp(-Math.atan2(ROD_TIP.y - 60, Math.max(120, dx)) - 0.25, -1.15, -0.2);
    }
    if (input.left) world.aimAngle = clamp(world.aimAngle - dt * 0.9, -1.15, -0.2);
    if (input.right) world.aimAngle = clamp(world.aimAngle + dt * 0.9, -1.15, -0.2);
  }

  if (world.mode === 'charge') {
    world.power = clamp(world.power + dt * 0.85, 0, 1);
    if (world.power >= 1) releaseCast(world);
  }

  if (world.mode === 'cast' && world.bobber) {
    const b = world.bobber;
    b.t += dt / b.dur;
    const k = clamp(b.t, 0, 1);
    b.x = b.sx + (b.tx - b.sx) * k;
    b.y = b.sy + (b.ty - b.sy) * k - Math.sin(k * Math.PI) * b.arc;
    if (k >= 1) {
      b.x = b.tx; b.y = b.ty;
      world.lureDepth = clamp((b.tx - 430) / (W - 500), 0, 1);
      world.mode = 'wait';
      world.biteTimer = range(world.rng, 1.4, 3.6) / (1 + world.upgrades.bait * 0.22);
      world.message = 'Watch the bobber… strike on the !';
      splash(world, b.x, WATER_Y + 2, 18);
      sfx.splash();
      // nearest fish of a fitting depth gets curious; a fresh one may be chosen at bite time
      let best = null; let bestD = 1e9;
      for (const f of world.fish) {
        const d = Math.abs(f.x - b.x) + Math.abs(f.sp.depth - world.lureDepth) * 420;
        if (d < bestD) { bestD = d; best = f; }
      }
      if (best) { best.state = 'curious'; world.hookedFish = best; }
    }
  }

  if (world.mode === 'wait') {
    world.biteTimer -= dt;
    if (world.bobber) world.bobber.y = WATER_Y + 6 + Math.sin(world.t * 3.2) * 3;
    if (world.biteTimer <= 0) {
      // the curious fish may swap to a depth-appropriate species at the last moment
      if (world.hookedFish && world.rng() < 0.55) {
        world.hookedFish.sp = weightedSpecies(world, world.lureDepth);
      }
      world.mode = 'bite'; world.biteWindow = 0.95;
      world.message = 'STRIKE! Press SPACE / click!';
      if (world.bobber) splash(world, world.bobber.x, WATER_Y + 2, 22);
      sfx.bite();
    }
  }

  if (world.mode === 'bite') {
    world.biteWindow -= dt;
    if (world.bobber) world.bobber.y = WATER_Y + 16 + Math.sin(world.t * 22) * 2;
    if (world.biteWindow <= 0) {
      world.toast = 'It got away…'; world.combo = 0; world.escaped++;
      endCast(world, 'aim'); world.message = 'Cast again';
      sfx.escape();
    }
  }

  if (world.mode === 'reel' && world.hookedFish) {
    const fish = world.hookedFish;
    world.surgeTimer -= dt;
    if (world.surgeTimer <= 0) {
      world.surge = world.rng() < 0.62 ? range(world.rng, 0.7, 1.5) * fish.sp.fight : 0;
      world.surgeTimer = range(world.rng, 0.7, 1.5);
    }
    const holding = input.hold;
    const lineFactor = 1 - world.upgrades.line * 0.13;
    if (holding) {
      world.tension += (16 + world.surge * 24) * lineFactor * dt;
      const reelSpeed = (128 + world.upgrades.rod * 30) * (world.tension > 78 ? 0.45 : 1);
      world.reelDist -= reelSpeed * dt;
      if (world.rng() < dt * 9) sfx.reel();
      if (world.rng() < dt * 6) splash(world, fish.x, WATER_Y + 2, 3);
    } else {
      world.tension -= 42 * dt;
      world.reelDist += (5 + world.surge * 17) * dt;
    }
    world.tension = clamp(world.tension, 0, 112);
    fish.x = ANGLER.x + 96 + world.reelDist * 1.55;
    fish.y = WATER_Y + 30 + Math.sin(world.t * 6 + fish.phase) * 16 + world.surge * 8;
    fish.dir = -1;
    if (world.tension >= 100) {
      world.toast = 'Line snapped!'; world.combo = 0; world.escaped++;
      endCast(world, 'aim'); world.message = 'Ease off when it surges';
      sfx.escape();
    } else if (world.reelDist <= 6) {
      landCatch(world);
    } else if (world.reelDist > world.reelMax + 260) {
      world.toast = 'It shook the hook'; world.combo = 0; world.escaped++;
      endCast(world, 'aim');
      sfx.escape();
    }
  }

  if (world.mode === 'caught' && world.banner) {
    world.banner.t += dt;
    if (world.banner.t > 3.4) { world.banner = null; world.mode = 'aim'; }
  }
}
