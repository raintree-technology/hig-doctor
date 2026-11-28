import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { refineSwift } from "@hig-core/engines/swift-structural";
import { detectPatterns } from "@hig-core/patterns";
import { SAMPLES } from "./audit-demo-fixtures";

// Same pipeline as AuditDemo.handleRun.
function concerns(key: keyof typeof SAMPLES) {
  const { code, filename } = SAMPLES[key];
  const base = detectPatterns(code, filename);
  const matches = filename.endsWith(".swift") ? refineSwift(base, code) : base;
  return matches.filter((m) => m.type === "concern").map((m) => m.ruleId);
}

describe("audit demo samples", () => {
  for (const key of Object.keys(SAMPLES) as (keyof typeof SAMPLES)[]) {
    test(`${key} ${key.endsWith("-good") ? "has no" : "has"} concerns`, () => {
      if (key.endsWith("-good")) assert.deepEqual(concerns(key), []);
      else assert.ok(concerns(key).length > 0);
    });
  }
});
