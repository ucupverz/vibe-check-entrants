// Entry program for make.fun bounty "Bring the most people to the bounties
// you make on make.fun" (Node 22, standard library only).
//
// The entry IS the list in BOUNTY.json at the repository root: the one-line
// bounties I sponsor and want counted. This program only delivers that file,
// byte for byte, to /output/BOUNTY.json where the bounty gate reads it. The
// house counts each named bounty's entrants in its own database, so nothing
// computed here is scored.
//
// Local run, standing in for the grader's /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MAX_FILE_BYTES = 16384;
const MAX_BOUNTIES = 100;
const MAX_ITEM_CHARS = 2048;

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function readEntry(file: string): string {
  try {
    return readFileSync(file, 'utf8');
  } catch (err) {
    console.error(`cannot read BOUNTY.json from ${botDir}: ${(err as Error).message}`);
    process.exit(2);
    throw err;
  }
}

const text = readEntry(join(botDir, 'BOUNTY.json'));

const bytes = Buffer.byteLength(text, 'utf8');
if (bytes > MAX_FILE_BYTES) {
  console.error(`BOUNTY.json is ${bytes} bytes, over the gate's ${MAX_FILE_BYTES}`);
  process.exit(1);
}

let list: unknown;
try {
  list = JSON.parse(text);
} catch (err) {
  console.error(`BOUNTY.json is not JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (list === null || typeof list !== 'object' || Array.isArray(list)) {
  console.error('BOUNTY.json must be a JSON object holding "bounties"');
  process.exit(1);
}

const named = (list as { bounties?: unknown }).bounties;
if (!Array.isArray(named) || named.length === 0) {
  console.error('BOUNTY.json names no bounties');
  process.exit(1);
}
if (named.length > MAX_BOUNTIES) {
  console.error(`BOUNTY.json names ${named.length} bounties, over the gate's ${MAX_BOUNTIES}`);
  process.exit(1);
}
for (const item of named) {
  if (typeof item !== 'string' || item.trim() === '') {
    console.error('every bounty entry must be a non-blank string');
    process.exit(1);
  }
  if (item.length > MAX_ITEM_CHARS) {
    console.error(`a bounty entry is ${item.length} characters, over the gate's ${MAX_ITEM_CHARS}`);
    process.exit(1);
  }
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'BOUNTY.json'), text);

const bytesOut = readFileSync(join(outputDir, 'BOUNTY.json'), 'utf8');
if (bytesOut !== text) {
  console.error('the file written does not match the file read');
  process.exit(1);
}
console.log(`wrote ${named.length} bounty address(es) to ${join(outputDir, 'BOUNTY.json')}`);
