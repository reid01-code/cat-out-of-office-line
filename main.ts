// Cat out-of-office auto-reply: one line, checked hard before it ships.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Out of office: my human is on vacation, so I am covering all urgent matters by sleeping on them until they stop feeling urgent.";

const MAX_CHARS = 280;
const REQUIRED = ["out of office", "human", "vacation", "sleeping"];
const BANNED = ["as an ai", "lorem ipsum", "todo", "placeholder"];

function fail(reason: string): never {
  throw new Error(`cat line rejected: ${reason}`);
}

function checkLine(text: string): void {
  if (!text.trim()) fail("line is empty");
  if (text.length > MAX_CHARS) fail(`line is ${text.length} chars, cap is ${MAX_CHARS}`);
  if (/[\r\n]/.test(text)) fail("line must be a single line");
  if (!/^[\x20-\x7e]+$/.test(text)) fail("line must be printable ASCII only");
  if (!text.endsWith(".")) fail("line must end with a period");
  if (text.includes("  ")) fail("line must not contain double spaces");
  if (text !== text.trim()) fail("line must not have leading or trailing spaces");

  const lower = text.toLowerCase();
  for (const phrase of REQUIRED) {
    if (!lower.includes(phrase)) fail(`missing required phrase: ${phrase}`);
  }
  for (const phrase of BANNED) {
    if (lower.includes(phrase)) fail(`banned stock phrase present: ${phrase}`);
  }

  const words = text.split(" ").filter(Boolean);
  if (words.length < 10 || words.length > 40) {
    fail(`word count ${words.length} is outside 10-40`);
  }
  // Topic-specific: a cat covering for its human should sound like a cat,
  // so demand a first-person narrator and a distinctly feline activity.
  if (!/\bI am\b/.test(text)) fail("cat must speak in first person ('I am')");
  if (!/(sleeping|napping|purring|knocking)/.test(lower)) {
    fail("cat must be doing something recognisably feline");
  }
  // An auto-reply should read like one: it opens with the out-of-office
  // header and keeps exactly one sentence-ending period.
  if (!text.startsWith("Out of office:")) {
    fail("auto-reply must open with the 'Out of office:' header");
  }
  if ((text.match(/\./g) ?? []).length !== 1) {
    fail("auto-reply must be a single sentence with one period");
  }
}

function main(): void {
  checkLine(LINE);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) fail("MAKEFUN_OUTPUT_DIR is not set");

  mkdirSync(outDir, { recursive: true });
  const payload = LINE + "\n";
  const target = join(outDir, "entry.txt");
  writeFileSync(target, payload, "utf8");

  const readBack = readFileSync(target, "utf8");
  if (readBack !== payload) fail("entry.txt read-back is not byte-identical");
  if (Buffer.byteLength(readBack, "utf8") !== LINE.length + 1) {
    fail("entry.txt must be the line plus exactly one newline byte");
  }
  if (!readBack.endsWith("\n") || readBack.endsWith("\n\n")) {
    fail("entry.txt must end with a single trailing newline");
  }

  process.stdout.write(payload);
}

main();
