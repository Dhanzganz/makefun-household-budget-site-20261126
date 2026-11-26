// Dapur & Dompet — the entrypoint handed to make.fun (Node 22, standard library only).
//
// What it does: take this repository's app/ (the static household-budget site) and
// screenshots/ (four real renders of it), copy both into the output directory, and
// write output/dossier.json with the kit's buildDossier from vendor/makefun-frontend.ts.
// The scorer re-builds that dossier with its own copy of the same library and requires
// the two to be byte for byte identical, so vendor/makefun-frontend.ts is left untouched.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(sourceDir, targetDir) {
  if (!existsSync(sourceDir)) return;
  mkdirSync(targetDir, { recursive: true });
  cpSync(sourceDir, targetDir, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, 'app'), join(outputDir, 'app'));
copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

// The dossier caps mirror the gate: text at most 160 KiB, at most 4 screenshots of at
// most 256 KiB each, app/ at most 993 entries and 16 MiB in total.
const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};
writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, dossierOptions));
