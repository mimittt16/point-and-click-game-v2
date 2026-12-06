// The deterministic screenshot scenes behind ?shot=start|play|end. Each one
// plays the real rules forward from a fresh world, clicking the same spots a
// player would click, for a fixed number of fixed steps — so the frame is what
// a short game really looks like, and the same seed always gives the same
// frame. Nothing here reads the clock or Math.random.
import { HOTSPOTS, INVENTORY, STEP } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const START_SECONDS = 5;
const PLAY_SETTLE_SECONDS = 2.5;
const END_SETTLE_SECONDS = 0.6;

function stepFor(world, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) world.step(STEP);
}

function click(world, x, y) {
  world.clickAt(x, y);
}

function slotCentre(slot) {
  return { x: slot.x + slot.size / 2, y: slot.y + slot.size / 2 };
}

// The mid-game state: sugar unlocked, coffee poured, radio on, cat awake,
// Pak Darma still waiting for his cup.
function stageMidGame(world) {
  click(world, 640, 360); // title screen: start the game
  const key = slotCentre(INVENTORY.slots[1]);
  click(world, key.x, key.y); // pick up the brass key
  click(world, HOTSPOTS.sugar.x, HOTSPOTS.sugar.y); // unlock the sugar tin
  click(world, HOTSPOTS.kettle.x, HOTSPOTS.kettle.y); // pour the coffee
  click(world, HOTSPOTS.radio.x, HOTSPOTS.radio.y); // a keroncong tune
  click(world, HOTSPOTS.cat.x, HOTSPOTS.cat.y); // wake Oren the cat
  stepFor(world, PLAY_SETTLE_SECONDS);
}

// The whole serve loop, as a player would play it: key, sugar tin, kettle,
// then the cup to Pak Darma. Radio and cat are flavour on the way.
function playServeLoop(world) {
  stageMidGame(world);
  click(world, HOTSPOTS.darma.x, HOTSPOTS.darma.y); // serve Pak Darma
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen the frame shows.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    stepFor(world, START_SECONDS);
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    stageMidGame(world);
    return { screen: SCREEN_PLAY };
  }
  playServeLoop(world);
  stepFor(world, 1.8 + END_SETTLE_SECONDS);
  return { screen: world.state.screen === SCREEN_END ? SCREEN_END : SCREEN_PLAY };
}
