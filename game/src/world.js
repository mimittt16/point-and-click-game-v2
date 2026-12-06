// The game's rules and state, with no drawing and no browser in it: screens,
// the sugar tin, the kettle, the radio, the cat, Pak Darma, the serve loop,
// and the seeded texture the renderer paints from. step() advances one fixed
// step; clickAt() answers a click and returns what happened as a small event
// object, so the caller can react without the world knowing about screens.
import { FIELD, HOTSPOTS, INVENTORY, STEP } from './config.js';
import { mulberry32, range } from './random.js';
import { createDialogue } from './dialogue.js';
import { ITEM_CUP, ITEM_KEY, createInventory } from './inventory.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export const EVENT_NONE = 'none';
export const EVENT_STARTED = 'started';
export const EVENT_UNLOCKED = 'unlocked';
export const EVENT_POURED = 'poured';
export const EVENT_SERVED = 'served';
export const EVENT_ENDED = 'ended';
export const EVENT_RADIO = 'radio';
export const EVENT_CAT = 'cat';

// Seconds of Pak Darma drinking before the warm end screen appears.
const DRINK_SECONDS = 1.8;
// How often the kettle breathes out a steam curl, and a music note, in seconds.
const STEAM_EVERY = 0.45;
const NOTE_EVERY = 0.7;

// Seeded paint texture: stars, clouds and brush strokes, fixed per seed so a
// screenshot taken twice from the same seed paints byte-identical pixels.
function buildTexture(seed) {
  const random = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 70; i += 1) {
    stars.push({
      x: random() * FIELD.width,
      y: random() * 190,
      r: range(random, 0.6, 1.8),
      twinkle: range(random, 0, Math.PI * 2),
    });
  }
  const clouds = [];
  for (let i = 0; i < 7; i += 1) {
    clouds.push({
      x: random() * FIELD.width,
      y: range(random, 40, 190),
      w: range(random, 120, 260),
      h: range(random, 18, 34),
      drift: range(random, 2, 6),
    });
  }
  const strokes = [];
  for (let i = 0; i < 90; i += 1) {
    strokes.push({
      x: random() * FIELD.width,
      y: range(random, 200, 636),
      len: range(random, 30, 120),
      w: range(random, 2, 7),
      hue: Math.floor(range(random, 0, 3)),
    });
  }
  return { stars, clouds, strokes };
}

function hitTest(x, y, spot) {
  const dx = x - spot.x;
  const dy = y - spot.y;
  return dx * dx + dy * dy <= spot.radius * spot.radius;
}

export function createWorld(seed = 1) {
  const dialogue = createDialogue();
  const inventory = createInventory();
  let texture = buildTexture(seed);
  // The mouse position in logical coordinates, for the hover label. The
  // renderer reads it; input.js writes it through setHoverPos.
  let hoverPos = null;

  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    sugarOpen: false,
    radioOn: false,
    catAwake: false,
    catStretch: 0,
    poured: false,
    served: false,
    paid: false,
    drinkTimer: 0,
    steamTimer: 0,
    noteTimer: 0,
    steam: [],
    notes: [],
    hint: '',
    hintTimer: 0,
    pours: 0,
    pets: 0,
  };

  function reset(nextSeed = seed) {
    texture = buildTexture(nextSeed);
    state.screen = SCREEN_TITLE;
    state.time = 0;
    state.sugarOpen = false;
    state.radioOn = false;
    state.catAwake = false;
    state.catStretch = 0;
    state.poured = false;
    state.served = false;
    state.paid = false;
    state.drinkTimer = 0;
    state.steamTimer = 0;
    state.noteTimer = 0;
    state.steam.length = 0;
    state.notes.length = 0;
    state.hint = '';
    state.hintTimer = 0;
    state.pours = 0;
    state.pets = 0;
    inventory.clearSelection();
    // Fresh inventory objects: a reset cup is empty again, the key unused.
    inventory.item(ITEM_CUP).full = false;
    inventory.item(ITEM_CUP).served = false;
    inventory.item(ITEM_KEY).used = false;
    dialogue.say('welcome');
  }

  function spawnSteam() {
    const kettle = HOTSPOTS.kettle;
    state.steam.push({
      x: kettle.x + 6,
      y: kettle.y - 34,
      age: 0,
      life: 1.6,
      drift: state.steam.length % 2 === 0 ? -14 : 12,
    });
    if (state.steam.length > 14) state.steam.shift();
  }

  function spawnNote() {
    const radio = HOTSPOTS.radio;
    state.notes.push({
      x: radio.x + 18,
      y: radio.y - 30,
      age: 0,
      life: 2.2,
      glyph: ['♪', '♫', '♩'][state.notes.length % 3],
    });
    if (state.notes.length > 8) state.notes.shift();
  }

  function step(dt) {
    state.time += dt;
    if (state.hintTimer > 0) {
      state.hintTimer -= dt;
      if (state.hintTimer <= 0) state.hint = '';
    }
    if (state.catStretch > 0) state.catStretch = Math.max(0, state.catStretch - dt);
    // The kettle always breathes a little steam; pouring makes it eager.
    state.steamTimer -= dt;
    if (state.steamTimer <= 0) {
      state.steamTimer = state.poured ? STEAM_EVERY * 0.5 : STEAM_EVERY;
      spawnSteam();
    }
    for (let i = state.steam.length - 1; i >= 0; i -= 1) {
      state.steam[i].age += dt;
      if (state.steam[i].age >= state.steam[i].life) state.steam.splice(i, 1);
    }
    if (state.radioOn) {
      state.noteTimer -= dt;
      if (state.noteTimer <= 0) {
        state.noteTimer = NOTE_EVERY;
        spawnNote();
      }
    }
    for (let i = state.notes.length - 1; i >= 0; i -= 1) {
      state.notes[i].age += dt;
      if (state.notes[i].age >= state.notes[i].life) state.notes.splice(i, 1);
    }
    if (state.served && state.screen === SCREEN_PLAY) {
      state.drinkTimer -= dt;
      if (state.drinkTimer <= 0) {
        state.screen = SCREEN_END;
        return EVENT_ENDED;
      }
    }
    return EVENT_NONE;
  }

  function showHint(text) {
    state.hint = text;
    state.hintTimer = 4;
  }

  // What the mouse is over, for the cursor and the hover label: a hotspot id,
  // an inventory item id, 'start' on the title button, or null.
  function hoverAt(x, y) {
    if (state.screen === SCREEN_TITLE) {
      if (x >= 490 && x <= 790 && y >= 520 && y <= 584) return 'start';
      return null;
    }
    if (state.screen !== SCREEN_PLAY) return null;
    for (const slot of INVENTORY.slots) {
      if (x >= slot.x && x <= slot.x + slot.size && y >= slot.y && y <= slot.y + slot.size) {
        return slot.id;
      }
    }
    for (const [id, spot] of Object.entries(HOTSPOTS)) {
      if (hitTest(x, y, spot)) return id;
    }
    return null;
  }

  function clickInventory(id) {
    inventory.select(id);
    return EVENT_NONE;
  }

  function clickHotspot(id) {
    if (id === 'kettle') {
      if (!state.sugarOpen) {
        dialogue.say('needSugarFirst');
        showHint('Buka tempat gula dulu dengan kunci kuningan.');
        return EVENT_NONE;
      }
      if (inventory.cupState() === 'full') {
        dialogue.say('poured');
        return EVENT_NONE;
      }
      inventory.fillCup();
      state.poured = true;
      state.pours += 1;
      spawnSteam();
      spawnSteam();
      dialogue.say('poured');
      inventory.select(ITEM_CUP);
      return EVENT_POURED;
    }
    if (id === 'sugar') {
      if (state.sugarOpen) {
        dialogue.say('sugarUnlocked');
        return EVENT_NONE;
      }
      if (inventory.selected === ITEM_KEY) {
        state.sugarOpen = true;
        inventory.useKey();
        inventory.clearSelection();
        dialogue.say('sugarUnlocked');
        return EVENT_UNLOCKED;
      }
      dialogue.say('needKeyFirst');
      showHint('Pilih dulu kunci kuningan di inventory, lalu klik tempat gula.');
      return EVENT_NONE;
    }
    if (id === 'radio') {
      state.radioOn = !state.radioOn;
      dialogue.say(state.radioOn ? 'radioOn' : 'radioOff');
      return EVENT_RADIO;
    }
    if (id === 'cat') {
      state.catAwake = !state.catAwake;
      state.catStretch = 1.2;
      state.pets += 1;
      dialogue.say(state.catAwake ? 'catAwake' : 'catAsleep');
      return EVENT_CAT;
    }
    if (id === 'darma') {
      if (state.served) {
        dialogue.say('alreadyServed');
        return EVENT_NONE;
      }
      if (inventory.cupState() !== 'full') {
        dialogue.say('cupEmpty');
        showHint('Tuang dulu kopi dari ketel ke cangkir.');
        return EVENT_NONE;
      }
      inventory.serveCup();
      state.served = true;
      state.paid = true;
      state.drinkTimer = DRINK_SECONDS;
      dialogue.say('thanks');
      return EVENT_SERVED;
    }
    return EVENT_NONE;
  }

  function clickAt(x, y) {
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      dialogue.say('welcome');
      return EVENT_STARTED;
    }
    if (state.screen === SCREEN_END) {
      reset();
      return EVENT_STARTED;
    }
    for (const slot of INVENTORY.slots) {
      if (x >= slot.x && x <= slot.x + slot.size && y >= slot.y && y <= slot.y + slot.size) {
        return clickInventory(slot.id);
      }
    }
    for (const [id, spot] of Object.entries(HOTSPOTS)) {
      if (hitTest(x, y, spot)) return clickHotspot(id);
    }
    return EVENT_NONE;
  }

  // The one-line objective shown at the top of the scene.
  function objective() {
    if (state.screen === SCREEN_TITLE) return 'Klik untuk mulai — malam terakhir warung sebelum tutup.';
    if (state.served) return 'Pak Darma menikmati kopinya…';
    if (state.poured) return 'Sajikan kopi ke Pak Darma, pelanggan terakhir.';
    if (state.sugarOpen) return 'Tuang kopi dari ketel ke cangkir.';
    return 'Buka tempat gula dengan kunci kuningan.';
  }

  return {
    state,
    dialogue,
    inventory,
    get texture() {
      return texture;
    },
    get hoverPos() {
      return hoverPos;
    },
    setHoverPos(pos) {
      hoverPos = pos;
    },
    reset,
    step,
    clickAt,
    hoverAt,
    objective,
    STEP,
  };
}
