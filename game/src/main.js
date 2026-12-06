// Warung Senja: boot, the frame loop, and the deterministic shot mode.
// In normal play the world steps on requestAnimationFrame with a clamped dt.
// With ?shot=start|play|end&seed=N the world is staged by shots.js and a
// single frame is painted — the same seed always paints the same frame.
import { FIELD } from './config.js';
import { createWorld } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '1', 10);
const seed = Number.isSafeInteger(seedParam) ? seedParam : 1;
const shot = params.get('shot');

const world = createWorld(seed);
let hover = null;

function describeState() {
  const s = world.state;
  if (s.screen === 'title') return 'Warung Senja: title screen. Click to start.';
  if (s.screen === 'end') return 'Warung Senja: end screen. Pak Darma enjoyed his coffee.';
  return `Warung Senja: ${world.objective()}`;
}

function paint() {
  render(ctx, world, hover);
  if (status) status.textContent = describeState();
}

if (shot) {
  // Deterministic shot mode: stage, paint once, stop. No clock is read.
  stageShot(shot, world);
  paint();
  window.__shotReady = true;
} else {
  attachInput(canvas, world, () => paint());
  canvas.addEventListener('pointermove', () => {
    hover = world.hoverAt(world.hoverPos.x, world.hoverPos.y);
  });
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    world.step(dt);
    paint();
    requestAnimationFrame(frame);
  }
  paint();
  requestAnimationFrame(frame);
}
