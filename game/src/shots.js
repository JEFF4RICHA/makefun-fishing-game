// Deterministic screenshot scenes (?shot=cover|reel|shop|end&seed=1).
// Each stages a real game state: a legendary on the line, the shop, the sunset tally.
import { SPECIES } from './config.js';

function giveLog(world) {
  const byId = (id) => SPECIES.find((s) => s.id === id);
  world.log = [
    { name: 'Emberfin', rarity: 'legendary', weight: 7.4, value: 612, sp: byId('ember') },
    { name: 'Gilded Carp', rarity: 'epic', weight: 5.1, value: 238, sp: byId('gold') },
    { name: 'Bluefin Runner', rarity: 'rare', weight: 8.2, value: 124, sp: byId('tuna') },
    { name: 'Paper Koi', rarity: 'rare', weight: 2.6, value: 81, sp: byId('koi') },
    { name: 'Lantern Trout', rarity: 'uncommon', weight: 1.9, value: 39, sp: byId('trout') },
    { name: 'Sunset Perch', rarity: 'common', weight: 1.1, value: 13, sp: byId('perch') },
  ];
  world.best = world.log[0];
}

export function stageShot(world, shot) {
  world.t = 7.3;
  if (shot === 'cover' || shot === 'reel') {
    world.mode = 'reel';
    world.dayLeft = 74; world.coins = 486; world.earned = 842; world.catches = 8; world.combo = 4;
    world.hooked = 11; world.escaped = 2;
    giveLog(world);
    const ember = SPECIES.find((s) => s.id === 'ember');
    const hero = { sp: ember, x: 742, y: 352, dir: -1, speed: 0, phase: 1.2, state: 'hooked', weight: 7.4 };
    world.fish[0] = hero;
    world.hookedFish = hero;
    world.reelMax = 640; world.reelDist = 418; world.tension = 66; world.surge = 1.1;
    world.message = 'Hold to reel — keep tension out of the red!';
    // splash burst around the hero
    for (let i = 0; i < 46; i++) {
      world.particles.push({
        x: 742 + (world.rng() - 0.5) * 130, y: 322 + world.rng() * 26,
        vx: (world.rng() - 0.5) * 150, vy: -60 - world.rng() * 170,
        life: 0.5 + world.rng() * 0.4, max: 0.9, r: 2 + world.rng() * 3.4,
        color: i % 3 ? '#dff6ff' : '#ffe9a8',
      });
    }
    world.ripples.push({ x: 742, y: 324, r: 30, life: 0.9 }, { x: 742, y: 324, r: 12, life: 1 });
    if (shot === 'cover') {
      world.banner = null;
    }
  } else if (shot === 'caught') {
    world.mode = 'caught';
    world.dayLeft = 96; world.coins = 612; world.earned = 912; world.catches = 9; world.combo = 5;
    giveLog(world);
    world.banner = { ...world.log[0], combo: 5, comboBonus: 92, t: 0.6 };
    world.message = 'Cast again — the light is fading';
  } else if (shot === 'shop') {
    world.mode = 'shop';
    world.dayLeft = 112; world.coins = 340; world.earned = 560; world.catches = 6;
    world.upgrades = { rod: 2, bait: 1, line: 1 };
    giveLog(world);
  } else if (shot === 'end') {
    world.mode = 'end';
    world.dayLeft = 0; world.coins = 388; world.earned = 1107; world.catches = 11;
    world.hooked = 14; world.escaped = 3; world.casts = 16;
    giveLog(world);
  } else if (shot === 'title') {
    world.mode = 'title';
  }
  return world;
}
