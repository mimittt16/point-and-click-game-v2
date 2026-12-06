// Everything Warung Senja paints, and nothing else: the dusk sky, the stall,
// Ibu Sari, Pak Darma, the cat, the hotspots, the inventory strip, the
// dialogue box and the title/end overlays. All art is procedural canvas work
// from the world's seeded texture — no image, no font and no network request.
import { DIALOGUE, FIELD, FONT, HOTSPOTS, INVENTORY, PALETTE, START_BUTTON, TITLE_FONT } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function woodPlanks(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const rows = Math.max(2, Math.floor(h / 26));
  for (let i = 0; i < rows; i += 1) {
    const ry = y + (h / rows) * i;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, ry);
    ctx.lineTo(x + w, ry);
    ctx.stroke();
  }
}

// ---- sky and street -------------------------------------------------------

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, 380);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 380);
  const t = world.state.time;
  for (const star of world.texture.stars) {
    const a = 0.35 + 0.3 * Math.sin(t * 1.4 + star.twinkle);
    ctx.globalAlpha = Math.max(0.05, a);
    ctx.fillStyle = '#ffe9b8';
    ctx.fillRect(star.x, star.y, star.r * 2, star.r * 2);
  }
  ctx.globalAlpha = 1;
  // Low sun, half-sunk behind the rooftops.
  const sun = ctx.createRadialGradient(1050, 165, 8, 1050, 165, 120);
  sun.addColorStop(0, PALETTE.sunCore);
  sun.addColorStop(0.5, PALETTE.sun);
  sun.addColorStop(1, 'rgba(232, 114, 74, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(1050, 165, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1050, 165, 46, 0, Math.PI * 2);
  ctx.fill();
  for (const cloud of world.texture.clouds) {
    const cx = ((cloud.x + t * cloud.drift) % (FIELD.width + 280)) - 140;
    ctx.fillStyle = 'rgba(255, 190, 150, 0.28)';
    ellipse(ctx, cx, cloud.y, cloud.w / 2, cloud.h / 2);
    ellipse(ctx, cx + cloud.w * 0.22, cloud.y + 6, cloud.w / 3, cloud.h / 2.4);
  }
}

function drawRooftops(ctx) {
  ctx.fillStyle = PALETTE.roofFar;
  const far = [[0, 330, 180, 60], [150, 315, 220, 75], [360, 335, 200, 55], [700, 320, 260, 70], [950, 335, 330, 55]];
  for (const [x, y, w, h] of far) ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.roofNear;
  const near = [[40, 355, 260, 40], [420, 360, 300, 36], [900, 358, 380, 38]];
  for (const [x, y, w, h] of near) ctx.fillRect(x, y, w, h);
  // A mosque dome and a minaret far away, for the skyline's silhouette.
  ctx.fillStyle = PALETTE.roofNear;
  ctx.beginPath();
  ctx.arc(1180, 330, 34, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(1146, 330, 68, 30);
  ctx.fillRect(60, 300, 14, 95);
  ctx.beginPath();
  ctx.moveTo(60, 300);
  ctx.lineTo(67, 282);
  ctx.lineTo(74, 300);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, world) {
  const g = ctx.createLinearGradient(0, 360, 0, FIELD.height);
  g.addColorStop(0, '#4a2c3a');
  g.addColorStop(1, '#2a1a26');
  ctx.fillStyle = g;
  ctx.fillRect(0, 360, FIELD.width, FIELD.height - 360);
  const hues = ['rgba(232, 114, 74, 0.10)', 'rgba(255, 210, 122, 0.08)', 'rgba(122, 59, 110, 0.12)'];
  ctx.lineCap = 'round';
  for (const s of world.texture.strokes) {
    ctx.strokeStyle = hues[s.hue];
    ctx.lineWidth = s.w;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + s.len, s.y + 3);
    ctx.stroke();
  }
}

// ---- the stall ------------------------------------------------------------

function drawAwning(ctx) {
  for (let i = 0; i < 14; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningA : PALETTE.awningB;
    const x = 120 + i * 74;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 74, 0);
    ctx.lineTo(x + 74, 78);
    ctx.quadraticCurveTo(x + 37, 96, x, 78);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(120, 0, 8, 560);
  ctx.fillRect(1152, 0, 8, 560);
  ctx.fillRect(120, 84, 1040, 10);
}

function drawStringLights(ctx, world) {
  const t = world.state.time;
  ctx.strokeStyle = '#1c1428';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(130, 96);
  ctx.quadraticCurveTo(640, 190, 1150, 96);
  ctx.stroke();
  for (let i = 0; i <= 16; i += 1) {
    const u = i / 16;
    const x = 130 + u * 1020;
    const y = 96 + Math.sin(u * Math.PI) * 52;
    const glow = 0.55 + 0.35 * Math.sin(t * 2 + i * 1.3);
    const g = ctx.createRadialGradient(x, y + 8, 1, x, y + 8, 16);
    g.addColorStop(0, `rgba(255, 210, 122, ${glow})`);
    g.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y + 8, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9b8';
    ellipse(ctx, x, y + 8, 5, 7);
  }
}

function drawLamp(ctx, world) {
  const t = world.state.time;
  ctx.strokeStyle = '#241a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(640, 92);
  ctx.lineTo(640, 168);
  ctx.stroke();
  const flicker = 0.85 + 0.1 * Math.sin(t * 7) + 0.05 * Math.sin(t * 13);
  const cone = ctx.createRadialGradient(640, 210, 10, 640, 210, 150);
  cone.addColorStop(0, `rgba(255, 210, 122, ${0.34 * flicker})`);
  cone.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.arc(640, 210, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d2b4f';
  ctx.beginPath();
  ctx.moveTo(612, 168);
  ctx.lineTo(668, 168);
  ctx.lineTo(652, 196);
  ctx.lineTo(628, 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lampGlow;
  ellipse(ctx, 640, 198, 12, 7);
}

function drawShelfAndRadio(ctx, world) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(800, 292, 220, 12);
  ctx.fillRect(818, 304, 10, 26);
  ctx.fillRect(992, 304, 10, 26);
  // Old wooden radio with a glowing dial.
  ctx.fillStyle = '#6b3a1e';
  roundRect(ctx, 852, 236, 108, 56, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2110';
  ctx.fillRect(864, 248, 48, 32);
  if (world.state.radioOn) {
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(868, 252, 40, 24);
    ctx.fillStyle = '#c94f43';
    ctx.fillRect(868, 252, 40, 5);
  } else {
    ctx.fillStyle = '#241a2e';
    ctx.fillRect(868, 252, 40, 24);
  }
  ctx.fillStyle = '#e8b93c';
  ellipse(ctx, 936, 262, 7, 7);
  ctx.strokeStyle = '#241a2e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(926, 244 + i * 8);
    ctx.lineTo(950, 244 + i * 8);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(958, 236);
  ctx.lineTo(982, 196);
  ctx.stroke();
  for (const note of world.state.notes) {
    const p = note.age / note.life;
    ctx.globalAlpha = 1 - p;
    ctx.fillStyle = '#ffe9b8';
    ctx.font = `bold ${26 - p * 8}px ${FONT}`;
    ctx.fillText(note.glyph, note.x + p * 26, note.y - p * 70);
  }
  ctx.globalAlpha = 1;
}

function drawSacksAndJars(ctx) {
  // Coffee sacks on the floor, left of the counter.
  for (const [x, label] of [[48, 'KOPI'], [118, 'GULA']]) {
    ctx.fillStyle = '#b99a68';
    ctx.beginPath();
    ctx.moveTo(x, 636);
    ctx.quadraticCurveTo(x - 8, 580, x + 22, 566);
    ctx.quadraticCurveTo(x + 52, 556, x + 66, 580);
    ctx.quadraticCurveTo(x + 74, 610, x + 66, 636);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6f45';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 10, 576);
    ctx.quadraticCurveTo(x + 34, 566, x + 58, 576);
    ctx.stroke();
    ctx.fillStyle = '#5a3a22';
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 34, 612);
    ctx.textAlign = 'left';
  }
  // Glass jars of beans on the counter's right end.
  for (let i = 0; i < 3; i += 1) {
    const x = 716 + i * 46;
    ctx.fillStyle = 'rgba(247, 234, 210, 0.35)';
    roundRect(ctx, x, 468, 36, 52, 6);
    ctx.fill();
    ctx.fillStyle = '#4a2c14';
    for (let b = 0; b < 8; b += 1) {
      ellipse(ctx, x + 8 + (b % 4) * 7, 478 + Math.floor(b / 4) * 16, 4, 3);
    }
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x - 2, 462, 40, 8);
  }
}

function drawCounter(ctx) {
  woodPlanks(ctx, 170, 520, 700, 116, PALETTE.wood, PALETTE.woodDark);
  ctx.fillStyle = PALETTE.counterTop;
  ctx.fillRect(160, 506, 720, 18);
  ctx.fillStyle = 'rgba(255, 244, 220, 0.25)';
  ctx.fillRect(160, 506, 720, 4);
}

function drawKettle(ctx, world) {
  const k = HOTSPOTS.kettle;
  // Small stove under the kettle.
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(k.x - 42, 500, 84, 20);
  ctx.fillStyle = '#e8724a';
  ellipse(ctx, k.x - 14, 502, 8, 4);
  ellipse(ctx, k.x + 14, 502, 8, 4);
  // Brass kettle body.
  const body = ctx.createLinearGradient(k.x - 36, 0, k.x + 36, 0);
  body.addColorStop(0, '#8a6a2a');
  body.addColorStop(0.5, '#e8b93c');
  body.addColorStop(1, '#8a6a2a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(k.x - 32, 500);
  ctx.quadraticCurveTo(k.x - 40, 452, k.x - 16, 442);
  ctx.lineTo(k.x + 16, 442);
  ctx.quadraticCurveTo(k.x + 40, 452, k.x + 32, 500);
  ctx.closePath();
  ctx.fill();
  // Spout, handle and lid.
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(k.x + 30, 462);
  ctx.quadraticCurveTo(k.x + 58, 452, k.x + 52, 428);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(k.x - 30, 470, 16, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ellipse(ctx, k.x, 440, 14, 5);
  ellipse(ctx, k.x, 434, 5, 5);
  // Steam curls rising from the spout.
  for (const s of world.state.steam) {
    const p = s.age / s.life;
    ctx.globalAlpha = (1 - p) * 0.55;
    ctx.strokeStyle = PALETTE.steam;
    ctx.lineWidth = 3 + p * 5;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.quadraticCurveTo(s.x + s.drift * p, s.y - 26 - p * 30, s.x + s.drift, s.y - 52 - p * 40);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawSugarTin(ctx, world) {
  const s = HOTSPOTS.sugar;
  ctx.fillStyle = world.state.sugarOpen ? '#d8c9a3' : '#7a6a4a';
  roundRect(ctx, s.x - 26, 478, 52, 42, 6);
  ctx.fill();
  ctx.fillStyle = world.state.sugarOpen ? '#f2e3c9' : '#5a4a30';
  ctx.fillRect(s.x - 26, 478, 52, 10);
  ctx.fillStyle = '#3d2b4f';
  ctx.font = 'bold 12px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('GULA', s.x, 506);
  ctx.textAlign = 'left';
  if (world.state.sugarOpen) {
    ctx.fillStyle = '#fff6e8';
    ellipse(ctx, s.x - 8, 476, 7, 3);
    ellipse(ctx, s.x + 10, 474, 6, 3);
    ctx.fillStyle = '#e8b93c';
    ctx.beginPath();
    ctx.moveTo(s.x - 26, 478);
    ctx.lineTo(s.x - 44, 462);
    ctx.lineTo(s.x - 26, 470);
    ctx.closePath();
    ctx.fill();
  } else {
    // A small brass padlock on the closed tin.
    ctx.fillStyle = PALETTE.keyGold;
    ctx.fillRect(s.x - 7, 492, 14, 12);
    ctx.strokeStyle = PALETTE.keyGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s.x, 492, 6, Math.PI, 0);
    ctx.stroke();
  }
}

// ---- people and the cat ---------------------------------------------------

function drawIbuSari(ctx, world) {
  const t = world.state.time;
  const bob = Math.sin(t * 1.2) * 2;
  const cx = 640;
  const cy = 400 + bob;
  // Body and batik apron behind the counter.
  ctx.fillStyle = '#7a3b6e';
  ctx.beginPath();
  ctx.moveTo(cx - 58, 520);
  ctx.quadraticCurveTo(cx - 52, 452, cx - 30, 436);
  ctx.lineTo(cx + 30, 436);
  ctx.quadraticCurveTo(cx + 52, 452, cx + 58, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c9';
  ctx.beginPath();
  ctx.moveTo(cx - 34, 520);
  ctx.lineTo(cx - 26, 452);
  ctx.lineTo(cx + 26, 452);
  ctx.lineTo(cx + 34, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c94f43';
  ctx.fillRect(cx - 14, 470, 28, 4);
  ctx.fillRect(cx - 14, 486, 28, 4);
  // Arms resting on the counter.
  ctx.strokeStyle = '#7a3b6e';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 44, 460);
  ctx.quadraticCurveTo(cx - 70, 500, cx - 52, 516);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 44, 460);
  ctx.quadraticCurveTo(cx + 70, 500, cx + 52, 516);
  ctx.stroke();
  // Headscarf, face and smile.
  ctx.fillStyle = '#c94f43';
  ctx.beginPath();
  ctx.arc(cx, cy, 46, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - 46, cy - 6, 92, 26);
  ctx.fillStyle = '#f2c9a0';
  ellipse(ctx, cx, cy + 8, 32, 34);
  ctx.fillStyle = '#c94f43';
  ctx.beginPath();
  ctx.arc(cx, cy - 6, 34, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  ctx.fillStyle = '#241a2e';
  ellipse(ctx, cx - 13, cy + 6, 3.5, 5);
  ellipse(ctx, cx + 13, cy + 6, 3.5, 5);
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy + 20, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232, 114, 74, 0.35)';
  ellipse(ctx, cx - 22, cy + 18, 6, 4);
  ellipse(ctx, cx + 22, cy + 18, 6, 4);
}

function drawPakDarma(ctx, world) {
  const d = HOTSPOTS.darma;
  const cx = d.x;
  const t = world.state.time;
  const drinking = world.state.served && world.state.screen === SCREEN_PLAY;
  const lean = drinking ? Math.sin(t * 6) * 1.5 : 0;
  // Table in front of him.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(905, 545, 305, 12);
  ctx.fillRect(927, 557, 12, 79);
  ctx.fillRect(1188, 557, 12, 79);
  // Body: batik shirt.
  ctx.fillStyle = '#2f6b4f';
  ctx.beginPath();
  ctx.moveTo(cx - 52, 545);
  ctx.quadraticCurveTo(cx - 48, 470, cx - 26, 458);
  ctx.lineTo(cx + 26, 458);
  ctx.quadraticCurveTo(cx + 48, 470, cx + 52, 545);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b93c';
  for (let i = 0; i < 4; i += 1) ellipse(ctx, cx - 24 + i * 16, 500, 4, 6);
  // Head, peci cap, moustache.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, cx + lean, 420, 30, 32);
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(cx + lean, 402, 30, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx + lean - 30, 396, 60, 10);
  ctx.fillStyle = '#241a2e';
  ellipse(ctx, cx + lean - 12, 418, 3, 4.5);
  ellipse(ctx, cx + lean + 12, 418, 3, 4.5);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + lean - 14, 436);
  ctx.quadraticCurveTo(cx + lean, 442, cx + lean + 14, 436);
  ctx.stroke();
  const smile = world.state.served ? 0.85 : 0.35;
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx + lean, 440, 9, Math.PI * (0.25 - smile * 0.15), Math.PI * (0.75 + smile * 0.15));
  ctx.stroke();
  // The served cup and his payment, on the table's left end.
  if (world.state.served) {
    drawCupIcon(ctx, cx - 62, 528, 22, 'full');
    ctx.fillStyle = PALETTE.keyGold;
    ellipse(ctx, cx - 96, 540, 9, 9);
    ctx.fillStyle = '#8a6a2a';
    ctx.font = 'bold 11px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('Rp', cx - 96, 544);
    ctx.textAlign = 'left';
  }
}

function drawCat(ctx, world) {
  const c = HOTSPOTS.cat;
  const t = world.state.time;
  // Bench.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1000, 606, 190, 12);
  ctx.fillRect(1014, 618, 10, 18);
  ctx.fillRect(1166, 618, 10, 18);
  const stretch = world.state.catStretch;
  const bodyLen = world.state.catAwake ? 52 + stretch * 26 : 46;
  ctx.fillStyle = '#e8862e';
  if (world.state.catAwake) {
    // Sitting up, tail high, ears up.
    ellipse(ctx, c.x, 592, bodyLen / 2 + 8, 20);
    ellipse(ctx, c.x - 18, 566, 18, 20);
    ctx.beginPath();
    ctx.moveTo(c.x - 32, 552);
    ctx.lineTo(c.x - 26, 534);
    ctx.lineTo(c.x - 18, 550);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(c.x - 8, 550);
    ctx.lineTo(c.x - 2, 532);
    ctx.lineTo(c.x + 4, 550);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a2e';
    ellipse(ctx, c.x - 24, 562, 2.5, 3.5);
    ellipse(ctx, c.x - 12, 562, 2.5, 3.5);
    ctx.strokeStyle = '#e8862e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.x + 26, 596);
    ctx.quadraticCurveTo(c.x + 52, 580, c.x + 48, 548 + Math.sin(t * 3) * 4);
    ctx.stroke();
  } else {
    // Curled up asleep, tail wrapped around, soft "Z" drifting up.
    ellipse(ctx, c.x, 594, bodyLen, 18);
    ellipse(ctx, c.x - 22, 588, 16, 14);
    ctx.strokeStyle = '#c96a1e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.x + 30, 600);
    ctx.quadraticCurveTo(c.x + 44, 606, c.x + 40, 592);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 246, 232, 0.8)';
    ctx.font = 'bold 18px ' + FONT;
    const z = (t % 2.4) / 2.4;
    ctx.globalAlpha = 1 - z;
    ctx.fillText('z', c.x - 34, 566 - z * 26);
    ctx.globalAlpha = 1;
    ctx.fillText('Z', c.x - 22, 556 - z * 20);
  }
}

// ---- hotspots, inventory, dialogue -----------------------------------------

function drawHotspotGlow(ctx, world) {
  if (world.state.screen !== SCREEN_PLAY) return;
  const t = world.state.time;
  const order = ['kettle', 'sugar', 'radio', 'cat', 'darma'];
  order.forEach((id, i) => {
    const spot = HOTSPOTS[id];
    const active = id === 'darma' ? world.state.poured && !world.state.served : true;
    if (!active) return;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.4);
    const r = spot.radius * (0.62 + 0.1 * pulse);
    const g = ctx.createRadialGradient(spot.x, spot.y, 4, spot.x, spot.y, r);
    g.addColorStop(0, `rgba(255, 210, 122, ${0.22 + 0.14 * pulse})`);
    g.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 233, 184, ${0.5 + 0.3 * pulse})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.radius * 0.55, t * 0.4, t * 0.4 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  });
}

function drawCupIcon(ctx, x, y, size, cupState) {
  // A small cup, drawn the same in the world and in the inventory strip.
  ctx.fillStyle = PALETTE.cupCream;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x + size - 4, y + size * 0.72);
  ctx.lineTo(x + 4, y + size * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6f45';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + size, y + size * 0.3, size * 0.22, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  if (cupState === 'full') {
    ctx.fillStyle = PALETTE.coffee;
    ellipse(ctx, x + size / 2, y + 3, size / 2 - 3, 3);
    ctx.strokeStyle = 'rgba(255, 244, 220, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + size / 2, y - 6);
    ctx.quadraticCurveTo(x + size / 2 + 4, y - 12, x + size / 2, y - 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a6f45';
  ctx.fillRect(x - 2, y + size * 0.72, size + 4, 3);
}

function drawKeyIcon(ctx, x, y, size, used) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.rotate(-0.6);
  ctx.globalAlpha = used ? 0.4 : 1;
  ctx.strokeStyle = PALETTE.keyGold;
  ctx.fillStyle = PALETTE.keyGold;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-size * 0.26, 0, size * 0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-size * 0.06, 0);
  ctx.lineTo(size * 0.34, 0);
  ctx.stroke();
  ctx.fillRect(size * 0.2, 0, 4, size * 0.2);
  ctx.fillRect(size * 0.3, 0, 4, size * 0.14);
  ctx.restore();
}

function drawInventory(ctx, world) {
  const inv = world.inventory;
  ctx.fillStyle = '#2a1a26';
  ctx.fillRect(0, INVENTORY.y, FIELD.width, INVENTORY.height);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, INVENTORY.y, FIELD.width, 6);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 13px ' + FONT;
  ctx.fillText('TAS', 24, INVENTORY.y + 48);
  for (const slot of INVENTORY.slots) {
    const selected = inv.selected === slot.id;
    ctx.fillStyle = selected ? '#4a2c3a' : '#3d2b4f';
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 10);
    ctx.stroke();
    if (slot.id === 'cup') {
      const cupState = inv.cupState();
      drawCupIcon(ctx, slot.x + 10, slot.y + 10, 34, cupState);
      if (cupState === 'served') {
        ctx.fillStyle = PALETTE.accent;
        ctx.font = 'bold 20px ' + FONT;
        ctx.fillText('✓', slot.x + 34, slot.y + 22);
      }
    } else {
      drawKeyIcon(ctx, slot.x + 6, slot.y + 6, 42, inv.item('key').used);
    }
    ctx.fillStyle = selected ? PALETTE.text : PALETTE.muted;
    ctx.font = (selected ? 'bold ' : '') + '12px ' + FONT;
    ctx.fillText(slot.label, slot.x, slot.y + slot.size + 14);
  }
}

function drawDialogue(ctx, world) {
  const line = world.dialogue.current;
  if (!line) return;
  ctx.fillStyle = 'rgba(36, 26, 46, 0.92)';
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 15px ' + FONT;
  ctx.fillText(line.speaker, DIALOGUE.x + 18, DIALOGUE.y + 26);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '17px ' + FONT;
  ctx.fillText(line.text, DIALOGUE.x + 18, DIALOGUE.y + 54);
}

function drawObjective(ctx, world) {
  if (world.state.screen !== SCREEN_PLAY) return;
  ctx.fillStyle = 'rgba(36, 26, 46, 0.85)';
  const text = world.objective();
  ctx.font = 'bold 15px ' + FONT;
  const w = ctx.measureText(text).width + 32;
  roundRect(ctx, 24, 132, w, 34, 17);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText('✦', 38, 155);
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(text, 60, 155);
}

function drawHint(ctx, world) {
  if (!world.state.hint) return;
  ctx.fillStyle = 'rgba(36, 26, 46, 0.9)';
  ctx.font = '15px ' + FONT;
  const w = ctx.measureText(world.state.hint).width + 32;
  roundRect(ctx, (FIELD.width - w) / 2, 586, w, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.fillText(world.state.hint, (FIELD.width - w) / 2 + 16, 607);
}

// ---- overlays ---------------------------------------------------------------

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(24, 14, 34, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const t = world.state.time;
  const bob = Math.sin(t * 1.6) * 4;
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = `bold 84px ${TITLE_FONT}`;
  ctx.shadowColor = 'rgba(232, 114, 74, 0.8)';
  ctx.shadowBlur = 30;
  ctx.fillText('WARUNG SENJA', FIELD.width / 2, 250 + bob);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.sun;
  ctx.font = 'italic 26px ' + TITLE_FONT;
  ctx.fillText('Warung kopi kecil di ujung senja', FIELD.width / 2, 300 + bob);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '18px ' + FONT;
  ctx.fillText('Klik ketel, radio, dan kucing. Buka tempat gula, tuang kopi,', FIELD.width / 2, 350);
  ctx.fillText('dan sajikan ke pelanggan terakhir sebelum warung tutup.', FIELD.width / 2, 378);
  const pulse = 0.75 + 0.25 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, START_BUTTON.x, START_BUTTON.y, START_BUTTON.width, START_BUTTON.height, 14);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#241a2e';
  ctx.font = 'bold 26px ' + FONT;
  ctx.fillText('MULAI', FIELD.width / 2, START_BUTTON.y + 42);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px ' + FONT;
  ctx.fillText('Mouse: klik hotspot & inventory  •  R: radio  •  K: kucing', FIELD.width / 2, 630);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, world) {
  ctx.fillStyle = 'rgba(24, 14, 34, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 340, 170, 600, 330, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 3;
  roundRect(ctx, 340, 170, 600, 330, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 44px ' + TITLE_FONT;
  ctx.fillText('Terima kasih!', FIELD.width / 2, 240);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px ' + FONT;
  ctx.fillText('Pak Darma menyeruput kopi terakhirnya,', FIELD.width / 2, 292);
  ctx.fillText('membayar, dan pulang dengan senyum.', FIELD.width / 2, 322);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '17px ' + FONT;
  ctx.fillText('Warung Senja tutup dengan hangat malam ini.', FIELD.width / 2, 362);
  ctx.fillText(`Kopi dituang: ${world.state.pours}  •  Kucing dielus: ${world.state.pets}`, FIELD.width / 2, 402);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 18px ' + FONT;
  ctx.fillText('Klik untuk main lagi', FIELD.width / 2, 462);
  ctx.textAlign = 'left';
}

function drawHoverLabel(ctx, world, hover) {
  if (!hover || world.state.screen !== SCREEN_PLAY || !world.hoverPos) return;
  const names = {
    kettle: 'Ketel — tuang kopi',
    sugar: world.state.sugarOpen ? 'Tempat gula — terbuka' : 'Tempat gula — terkunci',
    radio: world.state.radioOn ? 'Radio — matikan lagu' : 'Radio — nyalakan lagu',
    cat: world.state.catAwake ? 'Oren — elus lagi' : 'Oren — bangunkan',
    darma: 'Pak Darma — sajikan kopi',
    cup: 'Cangkir kopi',
    key: 'Kunci kuningan',
  };
  const label = names[hover];
  if (!label) return;
  ctx.font = 'bold 14px ' + FONT;
  const w = ctx.measureText(label).width + 24;
  const x = Math.min(FIELD.width - w - 12, Math.max(12, world.hoverPos.x + 16));
  const y = Math.max(12, world.hoverPos.y - 40);
  ctx.fillStyle = 'rgba(36, 26, 46, 0.92)';
  roundRect(ctx, x, y, w, 28, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(label, x + 12, y + 19);
}

// ---- the frame ---------------------------------------------------------------

export const SCREEN_TITLE_ID = SCREEN_TITLE;
export const SCREEN_PLAY_ID = SCREEN_PLAY;
export const SCREEN_END_ID = SCREEN_END;

export function render(ctx, world, hover) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx, world);
  drawRooftops(ctx);
  drawGround(ctx, world);
  drawAwning(ctx);
  drawShelfAndRadio(ctx, world);
  drawSacksAndJars(ctx);
  drawCounter(ctx);
  drawKettle(ctx, world);
  drawSugarTin(ctx, world);
  drawIbuSari(ctx, world);
  drawPakDarma(ctx, world);
  drawCat(ctx, world);
  drawLamp(ctx, world);
  drawStringLights(ctx, world);
  drawHotspotGlow(ctx, world);
  drawObjective(ctx, world);
  drawHint(ctx, world);
  // The overlays dim the scene but sit under the inventory strip and the
  // dialogue box, so the cover shot still shows Ibu Sari's welcome line and
  // the two inventory objects on the title screen.
  if (world.state.screen === SCREEN_TITLE) drawTitle(ctx, world);
  if (world.state.screen === SCREEN_END) drawEnd(ctx, world);
  drawInventory(ctx, world);
  drawDialogue(ctx, world);
  drawHoverLabel(ctx, world, hover);
}
