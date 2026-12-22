// THE TIDE VAULT v2 — escape-room entrypoint
// A brass tide-door, seven flooded views, 75 hotspots, 44 clues, 3 endings.
// This file only packages the game: it stages game/ and screenshots/ into the
// output directory and writes the dossier the judges read. No game logic here.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

// The repo root is wherever this file lives, regardless of the caller's cwd.
const repoDir = dirname(fileURLToPath(import.meta.url));

// The platform tells us where artifacts go; /output is the standing fallback.
// A blank/whitespace value counts as unset rather than staging into cwd.
const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim() || "/output";

// Caps for this bounty: a generous text budget, four screenshots, and a game
// tree that stays well inside the platform's file/byte/path limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stage(sourceName: string, required: boolean): void {
  const from = join(repoDir, sourceName);
  if (!existsSync(from)) {
    if (required) throw new Error(`missing ${sourceName}/ in ${repoDir}`);
    return;
  }
  cpSync(from, join(outDir, sourceName), { recursive: true });
}

function main(): void {
  // Create the output tree in place — never remove the output dir itself,
  // which may be a mount the platform owns.
  mkdirSync(outDir, { recursive: true });

  stage("game", true);
  stage("screenshots", false);

  const dossier = buildDossier(outDir, caps);
  const dossierPath = join(outDir, "dossier.json");
  writeFileSync(dossierPath, dossier);
  console.log(
    `THE TIDE VAULT v2 dossier written to ${dossierPath} (${dossier.byteLength} bytes)`,
  );
}

try {
  main();
} catch (err) {
  if (err instanceof DossierError) {
    // A cap violation is a packaging problem to report, not a crash to hide:
    // surface the vendor's message and fail the run with a clean exit code.
    console.error(err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
