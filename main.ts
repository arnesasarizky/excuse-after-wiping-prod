// The excuse you blurt out after wiping production.
//
// Writes exactly one spoken line to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR/entry.txt when set), then validates it:
// 1-140 characters, exactly one line, valid UTF-8, not only whitespace.
// The file is read back and compared byte for byte before we report success.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EXCUSE =
  "I dropped prod because the prompt asked 'are you sure?' and I was sure it was staging — our last backup is 847 days old.";

// Validates a one-line excuse against the 1-140 character gate and
// returns its character count. Throws on any violation.
function validateExcuse(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 140) {
    throw new Error(`excuse is ${chars} characters, outside the 1-140 gate`);
  }
  if (text.includes("\n") || text.trim().length === 0) {
    throw new Error("excuse must be exactly one non-blank line");
  }
  return chars;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");

const bytes = Buffer.from(EXCUSE, "utf8");
writeFileSync(outPath, bytes);

// Self-check: the written file must round-trip byte-identical.
const roundTrip = readFileSync(outPath);
if (!roundTrip.equals(bytes)) {
  throw new Error("entry.txt did not round-trip byte-identical");
}

const chars = validateExcuse(EXCUSE);

console.log(`Wrote ${outPath}: ${chars} characters, ${bytes.length} bytes`);
console.log(EXCUSE);
