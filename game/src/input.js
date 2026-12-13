// Keyboard + mouse. One hold button: charge a cast, strike, reel.
import { beginCharge, releaseCast, pressAction, buyUpgrade } from './world.js';
import { setMuted, isMuted } from './audio.js';

export function createInput(canvas, world, onRestart) {
  const input = { hold: false, left: false, right: false, aimX: null };
  let toastTimer = null;
  const flashToast = () => {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { world.toast = ''; }, 2200);
  };
  const press = () => {
    if (world.mode === 'title' || world.mode === 'bite' || world.mode === 'wait' || world.mode === 'caught') {
      pressAction(world); flashToast();
    } else if (world.mode === 'aim') {
      beginCharge(world);
    }
    input.hold = true;
  };
  const release = () => {
    if (world.mode === 'charge') releaseCast(world);
    input.hold = false;
  };
  const toGameX = (clientX) => {
    const r = canvas.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * 1280;
  };
  canvas.addEventListener('pointermove', (e) => { input.aimX = toGameX(e.clientX); });
  canvas.addEventListener('pointerdown', (e) => { input.aimX = toGameX(e.clientX); press(); });
  window.addEventListener('pointerup', release);
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
    if (k === 'arrowleft' || k === 'a') input.left = true;
    if (k === 'arrowright' || k === 'd') input.right = true;
    if (k === 'b') {
      if (world.mode === 'shop') world.mode = world.shopFrom === 'shop' ? 'aim' : world.shopFrom;
      else if (world.mode === 'aim' || world.mode === 'caught') { world.shopFrom = world.mode; world.mode = 'shop'; world.banner = null; }
    }
    if (k === 'escape' && world.mode === 'shop') world.mode = 'aim';
    if (world.mode === 'shop' && ['1', '2', '3'].includes(k)) { buyUpgrade(world, Number(k) - 1); flashToast(); }
    if (k === 'm') { setMuted(!isMuted()); world.toast = isMuted() ? 'Muted' : 'Sound on'; flashToast(); }
    if (k === 'r' && world.mode === 'end') onRestart();
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') release();
    if (k === 'arrowleft' || k === 'a') input.left = false;
    if (k === 'arrowright' || k === 'd') input.right = false;
  });
  return input;
}
