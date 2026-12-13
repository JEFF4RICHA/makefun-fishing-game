// Emberfin Cove — boot, canvas scaling, main loop.
import { W, H } from './config.js';
import { createWorld, update } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');

let world = createWorld(seed);
if (shot) stageShot(world, shot);

let input = createInput(canvas, world, () => {
  world = createWorld(seed + Math.floor(Math.random() * 1000));
  world.mode = 'aim';
  input = createInput(canvas, world, () => location.reload());
});

let last = performance.now();
let statusTick = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(world, dt, input);
  render(ctx, world);
  statusTick += dt;
  if (statusTick > 1) {
    statusTick = 0;
    status.textContent = `Emberfin Cove. ${world.message}. Coins ${world.coins}, catches ${world.catches}, ${Math.ceil(world.dayLeft)} seconds of light left.`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
