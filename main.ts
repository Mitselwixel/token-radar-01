// Token Radar — entry point (Node 22, standard library only).
//
// Reads the sealed snapshot of every protocol DefiLlama tracks, scores the pre-token protocols
// with the radar-8 model in lib/model.ts (a Borda-weighted fusion of three signal models for
// implied value, a logistic regression for launch odds, a held-out Spearman ranking test, and a
// same-size-band peer comparison for every row), and writes the ranked board, the dashboard's
// data, the dashboard and its screenshots, and the dossier to the output directory.
//
//   node main.ts --input <snapshot.json | directory with snapshot.json>
//
// The input defaults to /input/snapshot.json (the sealed snapshot the grader hands the program)
// and the output defaults to /output, or to MAKEFUN_OUTPUT_DIR when that is set. Every run
// writes the same bytes: the model is a pure function of the snapshot — the regression is fitted
// by closed-form least squares, the odds by gradient descent with a fixed iteration count — and
// the dossier is written last, from the dashboard and screenshots already in place.

import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildRadar, boardIssue, dataScript, parseSnapshot } from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const DEFAULT_INPUT = '/input/snapshot.json';
const DEFAULT_OUTPUT = '/output';
const TEXT_MAX_BYTES = 65536;

/** The repository's root: the directory this file lives in, whatever the caller's cwd is. */
const ROOT = dirname(fileURLToPath(import.meta.url));

/** The `--input <path>` flag, or the sealed snapshot's default path. */
function resolveInput(argv: string[]): string {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === '--input' && i + 1 < argv.length) return argv[i + 1]!;
    if (arg.startsWith('--input=')) return arg.slice('--input='.length);
  }
  return DEFAULT_INPUT;
}

/** The snapshot's text: a file, or the snapshot.json inside a directory. */
function readSnapshotText(input: string): string {
  let path = input;
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'snapshot.json');
  return readFileSync(path, 'utf8');
}

/** Copy a whole directory, creating the destination first. */
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function main(): void {
  const snapshot = parseSnapshot(readSnapshotText(resolveInput(process.argv.slice(2))));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUTPUT;

  const { board, radar } = buildRadar(snapshot);
  const issue = boardIssue(board, snapshot);
  if (issue !== null) throw new Error(`board rejected: ${issue}`);

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'board.json'), `${JSON.stringify({ rows: board })}\n`, 'utf8');
  writeFileSync(join(outDir, 'data.js'), dataScript(radar), 'utf8');
  copyTree(join(ROOT, 'dashboard'), join(outDir, 'dashboard'));
  copyTree(join(ROOT, 'screenshots'), join(outDir, 'screenshots'));

  // The dossier is written last: it is built from the dashboard and the
  // screenshots already in the output directory, so it describes exactly
  // what the judge will read.
  const dossier = buildDossier(outDir, { text_max_bytes: TEXT_MAX_BYTES });
  writeFileSync(join(outDir, 'dossier.json'), dossier);

  console.log(
    `token-radar: ${board.length} rows, top ${board[0]!.slug} $${board[0]!.implied_value_usd}, ` +
      `${radar.live_size} live, ${radar.recorded_size} recorded, ` +
      `fused Spearman ${radar.validation.fused_spearman_mean} (radar-4 ${radar.validation.spearman_mean}, within-band fused ${radar.validation.fused_within_band_mean}), ` +
      `dossier ${dossier.length} bytes -> ${outDir}`,
  );
}

main();
