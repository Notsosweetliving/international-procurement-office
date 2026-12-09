import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? sourceFiles(join(directory, entry.name)) : /\.tsx?$/.test(entry.name) ? [join(directory, entry.name)] : []);
}

test("active UI uses SVG direction icons without Unicode arrow glyphs", () => {
  for (const file of [...sourceFiles("app"), ...sourceFiles("components")]) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /[←↑→↓↗↘➜➔➡]/, file);
  }
  const icons = readFileSync("components/ui-icons.tsx", "utf8");
  assert.match(icons, /function ArrowIcon/);
  assert.match(icons, /stroke="currentColor"/);
});

test("brand icon and accessible regional selector use vector artwork", () => {
  const shell = readFileSync("components/site-shell.tsx", "utf8");
  const icons = readFileSync("components/ui-icons.tsx", "utf8");
  const favicon = readFileSync("app/icon.svg", "utf8");
  assert.match(shell, /<BrandMark \/>/);
  assert.match(shell, /<FlagIcon region=\{region\} \/>/);
  assert.match(shell, /<select aria-label="Choose country"/);
  assert.match(icons, /United Kingdom flag/);
  assert.match(icons, /United States flag/);
  assert.match(favicon, /circle cx="53" cy="49"/);
});
