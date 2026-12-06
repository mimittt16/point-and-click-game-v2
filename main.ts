// Warung Senja — the program that hands the game in (Node 22, standard
// library only). It copies this repository's game/ and screenshots/ into the
// output directory and writes /output/dossier.json with the vendored make.fun
// library, so the judge can read the game. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The run is deterministic: the output directory is rebuilt from scratch on
// every run, files are copied in a fixed order, and nothing in the output
// carries a timestamp, so two runs write byte-identical files.
import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this bounty: only text_max_bytes shapes the
// dossier's bytes; the others refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  cpSync(from, to, { recursive: true });
}

function rebuildOutput(): void {
  // Start clean so a stale file from an earlier run can never leak into the
  // dossier and break byte-identical reruns. The output directory itself
  // is a mount point in the grader and cannot be removed, renamed or
  // chmodded — clear only the entries inside it, never the directory.
  mkdirSync(outDir, { recursive: true });
  for (const entry of readdirSync(outDir)) {
    rmSync(join(outDir, entry), { recursive: true, force: true });
  }
  copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  // Directories this program makes take the process umask; the grader
  // reads the output as another user, so pin this one world-readable.
  chmodSync(join(outDir, 'screenshots'), 0o755);
  if (existsSync(join(repoRoot, 'screenshots'))) {
    copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));
  }
}

// ---- a human-readable report of every cap the output breaks -----------------

function imageDimensions(path: string): string {
  const bytes = readFileSync(path);
  // PNG: width and height are the first 8 bytes of the IHDR chunk.
  if (bytes.length >= 24 && bytes[0] === 0x89 && bytes[1] === 0x50) {
    const width = bytes.readUInt32BE(16);
    const height = bytes.readUInt32BE(20);
    return `${width}x${height}`;
  }
  // JPEG: walk the markers to the first frame header (SOF0/SOF1/SOF2).
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let at = 2;
    while (at + 9 < bytes.length) {
      if (bytes[at] !== 0xff) break;
      const marker = bytes[at + 1];
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        const height = bytes.readUInt16BE(at + 5);
        const width = bytes.readUInt16BE(at + 7);
        return `${width}x${height}`;
      }
      const size = bytes.readUInt16BE(at + 2);
      at += 2 + size;
    }
  }
  return 'unknown size';
}

function walkTree(dir: string, base: string, found: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    const shown = base ? `${base}/${entry.name}` : entry.name;
    found.push(shown);
    if (entry.isDirectory()) walkTree(path, shown, found);
  }
}

function refusalLines(): string[] {
  const lines: string[] = [];
  const gameDir = join(outDir, 'game');
  const entries: string[] = [];
  walkTree(gameDir, '', entries);
  let gameBytes = 0;
  let indexBytes = 0;
  for (const rel of entries) {
    const path = join(gameDir, rel);
    if (!lstatSync(path).isDirectory()) {
      const size = statSync(path).size;
      gameBytes += size;
      if (rel === 'index.html') indexBytes = size;
      if (lstatSync(path).isSymbolicLink()) lines.push(`dossier: game/${rel} is a symbolic link`);
      if (Buffer.byteLength(`game/${rel}`, 'utf8') > 1000) lines.push(`dossier cap: game/${rel} path over 1000 bytes`);
    }
  }
  if (entries.length > 993) lines.push(`dossier cap: game has ${entries.length} files and directories, over 993`);
  if (gameBytes > 50331648) lines.push(`dossier cap: game is ${gameBytes} bytes, over 48 MiB`);
  if (indexBytes > 1048576) lines.push(`dossier cap: game/index.html is ${indexBytes} bytes, over 1 MiB`);
  const shotsDir = join(outDir, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
    if (shots.length < 3 || shots.length > 4) lines.push(`dossier cap: screenshots has ${shots.length} images, need 3 or 4`);
    for (const name of shots) {
      const path = join(shotsDir, name);
      const size = statSync(path).size;
      if (size > 262144) lines.push(`dossier cap: screenshots/${name} is ${size} bytes, over 256 KiB (${imageDimensions(path)})`);
    }
  }
  return lines;
}

// ---- the hand-in ------------------------------------------------------------

rebuildOutput();

try {
  const dossier = buildDossier(outDir, caps);
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  // Same umask point as the screenshots directory: the grader reads the
  // output as another user, so pin the dossier world-readable.
  chmodSync(dossierPath, 0o644);
  console.log(`Warung Senja handed in: ${dossierPath} (${dossier.length} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  for (const line of refusalLines()) console.error(`  ${line}`);
  process.exitCode = 1;
}
