import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { PatternMatch } from "@hig-core/patterns";
import {
  categoryLabel,
  compareReviewRuns,
  concernFindings,
  groupBySeverity,
} from "./audit-review";

function match(overrides: Partial<PatternMatch> = {}): PatternMatch {
  return {
    ruleId: "web/missing-alt",
    engine: "regex",
    category: "foundations",
    subcategory: "accessibility",
    type: "concern",
    pattern: "missing alt",
    line: 1,
    lineContent: "<img>",
    file: "Hero.tsx",
    severity: "critical",
    ...overrides,
  };
}

describe("audit review", () => {
  test("prioritizes concerns by severity and source order", () => {
    const findings = concernFindings([
      match({ ruleId: "moderate", severity: "moderate", line: 1 }),
      match({ ruleId: "serious", severity: "serious", line: 8 }),
      match({ ruleId: "critical-later", line: 7 }),
      match({ ruleId: "critical-first", line: 2 }),
    ]);

    assert.deepEqual(
      findings.map((finding) => finding.ruleId),
      ["critical-first", "critical-later", "serious", "moderate"],
    );
  });

  test("groups positive and concern findings separately", () => {
    const grouped = groupBySeverity([
      match(),
      match({ ruleId: "serious", severity: "serious" }),
      match({ ruleId: "moderate", severity: "moderate" }),
      match({ ruleId: "positive", type: "positive", severity: undefined }),
    ]);

    assert.equal(grouped.critical.length, 1);
    assert.equal(grouped.serious.length, 1);
    assert.equal(grouped.moderate.length, 1);
    assert.equal(grouped.positives.length, 1);
  });

  test("reports resolved, introduced, and unchanged concerns", () => {
    const previous = [
      match({ ruleId: "resolved" }),
      match({ ruleId: "unchanged", line: 2 }),
    ];
    const current = [
      match({ ruleId: "unchanged", line: 2 }),
      match({ ruleId: "introduced", line: 3 }),
    ];

    assert.deepEqual(compareReviewRuns(current, previous), {
      resolved: 1,
      introduced: 1,
      unchanged: 1,
    });
    assert.equal(compareReviewRuns(current, null), null);
  });

  test("formats internal categories for readers", () => {
    assert.equal(categoryLabel("components-layout"), "Layout");
    assert.equal(categoryLabel("foundations"), "Foundations");
  });
});
