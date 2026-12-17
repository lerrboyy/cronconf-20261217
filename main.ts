// Cron Job Confessions — 140-character excuse entry.
// The joke: five crontab asterisks read as a five-star self-review.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EXCUSE =
  "Five stars in the crontab — I typed * * * * * for monthly, it ran every minute, and 1,439 extra runs later it's still applauding itself.";
const MAX_CHARS = 140;

function validate(text: string): number {
  const count = [...text].length;
  if (count === 0) throw new Error("excuse is empty");
  if (count > MAX_CHARS) throw new Error(`excuse is ${count} chars, over ${MAX_CHARS}`);
  if (/[\r\n]/.test(text)) throw new Error("excuse must stay on one line");
  if (/[\u0000-\u001f\u007f]/.test(text)) throw new Error("control character in excuse");
  if (text !== text.trim() || text.includes("  ")) throw new Error("spacing is not clean");
  // Keep the confession anchored to the scheduling blunder itself.
  for (const marker of ["crontab", "* * * * *", "monthly", "every minute"]) {
    if (!text.includes(marker)) throw new Error(`excuse lost its marker: ${marker}`);
  }
  return count;
}

function run(): void {
  const count = validate(EXCUSE);
  const dir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
  const file = join(dir, "entry.txt");
  const bytes = Buffer.from(EXCUSE + "\n", "utf8");
  writeFileSync(file, bytes);
  if (!readFileSync(file).equals(bytes)) throw new Error("entry.txt byte read-back mismatch");
  console.log(`entry.txt written (${count}/${MAX_CHARS} chars)`);
}

run();
