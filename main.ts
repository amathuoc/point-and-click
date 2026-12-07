// Last Light at Gannet Wharf: the hand-in program for make.fun's point and click bounty.
// Node 22, standard library only. It copies the playable game (game/) and its screenshots
// (screenshots/) into the output folder and writes dossier.json with the kit's buildDossier.
// The grader's output folder is /output; set MAKEFUN_OUTPUT_DIR to run it anywhere else:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's caps for this bounty: 160 KiB of source text, 3-4 screenshots of 256 KiB, the game tree limits. */
const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copies one folder of the repository into the output folder, whole. */
function copyFolder(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`main.ts: ${name}/ is missing from the repository`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

/** Lists the screenshots that will become the judge's contact sheet, cover first. */
function screenshotNames(): string[] {
  return readdirSync(join(outputDir, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
}

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  copyFolder('game');
  copyFolder('screenshots');
  const shots = screenshotNames();
  if (shots.length < 3 || shots.length > 4) throw new Error(`main.ts: expected 3 or 4 screenshots, found ${shots.length}`);
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, GATE_CAPS));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: buildDossier refused the entry: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

handIn();
