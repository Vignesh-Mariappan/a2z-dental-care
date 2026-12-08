/**
 * Test-only resolve hook (owner: lead). Lets `node --test` (native TS type stripping) load
 * source files the same way tsc/Next do: maps the "@/" alias to src/ and resolves
 * extensionless relative imports to .ts / index.ts. Used via `npm test` only.
 */
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";

const SRC = new URL("../src/", import.meta.url);
const HAS_EXT = /\.(?:[cm]?[jt]sx?|json)$/;

registerHooks({
  resolve(specifier, context, nextResolve) {
    let target = specifier.startsWith("@/") ? new URL(specifier.slice(2), SRC).href : specifier;
    const isPath = target.startsWith("file:") || target.startsWith("./") || target.startsWith("../");
    if (isPath && !HAS_EXT.test(target)) {
      const base = new URL(target, context.parentURL).href;
      for (const suffix of [".ts", "/index.ts"]) {
        const candidate = new URL(base + suffix);
        if (existsSync(candidate)) return nextResolve(candidate.href, context);
      }
    }
    return nextResolve(target, context);
  },
});
