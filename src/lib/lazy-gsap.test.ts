/**
 * Guard for the initial-JS budget (PROMPT.md: ≤ 180 KB gz). GSAP must load lazily through
 * `useGsap` / `loadGsap` in src/components/motion/gsap.ts. A static `import gsap from "gsap"` in a
 * section pulls ~45 KB gz into the first load. Type-only imports are fine.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const SECTIONS = join(process.cwd(), "src/components/sections");
const STATIC_GSAP = /^\s*import\s+(?!type\b)[^;]*\bfrom\s+["']gsap(?:\/[^"']*)?["']/m;

test("sections never import gsap statically", () => {
  const offenders = readdirSync(SECTIONS)
    .filter((file) => /\.tsx?$/.test(file))
    .filter((file) => STATIC_GSAP.test(readFileSync(join(SECTIONS, file), "utf8")));
  assert.deepEqual(
    offenders,
    [],
    `use useGsap from @/components/motion/gsap in: ${offenders.join(", ")}`,
  );
});
