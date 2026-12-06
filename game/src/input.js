// Pointer and keyboard input, translated into logical scene coordinates.
// The canvas is scaled to the window; this module maps client pixels back to
// the 1280x720 logical field, tracks the hover target for the cursor and the
// hover label, and forwards clicks and a few shortcut keys to the world.
import { FIELD } from './config.js';

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = FIELD.width / rect.width;
  const scaleY = FIELD.height / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

export function attachInput(canvas, world, onEvent) {
  function updateHover(event) {
    const pos = toLogical(canvas, event.clientX, event.clientY);
    world.setHoverPos(pos);
    const hover = world.hoverAt(pos.x, pos.y);
    canvas.style.cursor = hover ? 'pointer' : 'default';
    return hover;
  }

  canvas.addEventListener('pointermove', (event) => {
    updateHover(event);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pos = toLogical(canvas, event.clientX, event.clientY);
    world.setHoverPos(pos);
    const result = world.clickAt(pos.x, pos.y);
    if (onEvent) onEvent(result);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'r' || event.key === 'R') {
      if (world.state.screen === 'play') {
        const result = world.clickAt(905, 300);
        if (onEvent) onEvent(result);
      }
    }
    if (event.key === 'k' || event.key === 'K') {
      if (world.state.screen === 'play') {
        const result = world.clickAt(1085, 585);
        if (onEvent) onEvent(result);
      }
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (world.state.screen === 'title' || world.state.screen === 'end') {
        const result = world.clickAt(FIELD.width / 2, FIELD.height / 2);
        if (onEvent) onEvent(result);
      }
    }
  });

  return { updateHover };
}
