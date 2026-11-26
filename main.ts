// The Self-Checkout Is Judging You — one smug line from the till.
// Reads the line from one-line.txt, gates it, writes it to /output/entry.txt.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LIMIT = 200;
const source = new URL("./one-line.txt", import.meta.url);
const text = readFileSync(source, "utf8").replace(/\n$/, "");

function problems(s: string): string[] {
  const found: string[] = [];
  const size = [...s].length;
  if (size < 1) found.push("empty");
  if (size > LIMIT) found.push(`over the limit: ${size}/${LIMIT}`);
  if (s.trim() !== s) found.push("padding at an edge");
  if (/[\r\n]/.test(s)) found.push("not a single line");
  if (/[\u0000-\u001f\u007f]/.test(s)) found.push("control characters present");
  if (/\s{2}/.test(s)) found.push("a double space slipped in");
  if (/https?:\/\//.test(s)) found.push("links do not belong in a till remark");
  if (!/[.!?]$/.test(s)) found.push("no closing punctuation");
  return found;
}

const bad = problems(text);
if (bad.length > 0) {
  for (const b of bad) console.error(`gate failed: ${b}`);
  process.exit(1);
}

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "entry.txt"), `${text}\n`);
console.log(text);
console.log(`wrote entry.txt: ${[...text].length}/${LIMIT} characters`);
