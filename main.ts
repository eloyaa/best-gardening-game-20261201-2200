// Sprout Hollow — the hand-in program for the make.fun gardening bounty.
//
// This file's only job is to stage the game for the grader. The game itself
// lives in game/ (plain static files: index.html plus its modules, no network
// requests, no build step) and the screenshots live in screenshots/. The
// program copies both into the output directory and asks the vendored
// make.fun library to write dossier.json, the summary the judge reads.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside a local run, MAKEFUN_OUTPUT_DIR is not set and the output goes to
// /output, the grader's writable directory. Node 22, standard library only.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// The folder this file sits in, and the folder the grader reads.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty, taken from the kit's gate: the text
// budget for the dossier, the screenshot count and size, and the limits on
// the game tree (how many files, how many bytes in all, how long a path).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stageGame(): void {
  mkdirSync(outDir, { recursive: true });

  // The whole game, as it is: every file under game/ goes to the output.
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });

  // The screenshots, when the folder is there. The dossier always expects
  // a screenshots/ directory in the output, even before the copy.
  const shotsOut = join(outDir, 'screenshots');
  mkdirSync(shotsOut, { recursive: true });
  const shotsIn = join(repoRoot, 'screenshots');
  if (existsSync(shotsIn)) {
    cpSync(shotsIn, shotsOut, { recursive: true });
  }
}

stageGame();

try {
  // buildDossier reads back what was just staged and writes the dossier;
  // the gate rebuilds it the same way and compares the two byte for byte,
  // so this program must not add, drop or edit anything after this call.
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    // The entry breaks a cap the scorer would refuse (too many files, a
    // screenshot over its size, a path too long). Say so and stop with a
    // failing exit code instead of leaving a stale or partial dossier.
    // A local run is where this gets read and fixed before submitting.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
