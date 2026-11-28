import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { categories } from "./skills-data";
import {
  getAllTopicMetas,
  getTopicBySlug,
  sanitizeTopicSourceUrl,
  splitAttribution,
} from "./topics";

describe("sanitizeTopicSourceUrl", () => {
  it("accepts Apple HIG source URLs", () => {
    assert.equal(
      sanitizeTopicSourceUrl(
        "https://developer.apple.com/design/human-interface-guidelines/tab-bars",
      ),
      "https://developer.apple.com/design/human-interface-guidelines/tab-bars",
    );
  });

  it("rejects non-Apple or unsafe URLs", () => {
    assert.equal(sanitizeTopicSourceUrl("javascript:alert(1)"), "");
    assert.equal(
      sanitizeTopicSourceUrl(
        "https://example.com/design/human-interface-guidelines/tab-bars",
      ),
      "",
    );
    assert.equal(
      sanitizeTopicSourceUrl("https://developer.apple.com/documentation/swift"),
      "",
    );
  });
});

describe("splitAttribution", () => {
  it("removes the attribution block and reads the snapshot date", () => {
    const { body, snapshotDate } = splitAttribution(
      "<!-- hig-doctor:attribution -->\n> **Source**: Apple.\n> Snapshot 2025-02-02.\n\n# Color\n\n> A real quote.\n",
    );
    assert.equal(snapshotDate, "2025-02-02");
    assert.equal(body, "# Color\n\n> A real quote.\n");
  });

  it("leaves content without a block alone", () => {
    assert.deepEqual(splitAttribution("# Color\n"), {
      body: "# Color\n",
      snapshotDate: null,
    });
  });
});

describe("skills corpus", () => {
  it("lists every skill directory in skills-data.ts", () => {
    const onDisk = readdirSync(path.join(process.cwd(), "..", "skills")).sort();
    const listed = categories.flatMap((c) => c.skills.map((s) => s.name));
    assert.deepEqual([...listed].sort(), onDisk);
  });

  it("parses title, source and an attribution-free body for every topic", () => {
    const metas = getAllTopicMetas();
    assert.ok(metas.length > 100);
    assert.equal(new Set(metas.map((m) => m.slug)).size, metas.length);
    for (const meta of metas) {
      assert.ok(meta.title && !meta.title.includes("|"), meta.slug);
      assert.ok(meta.source, `${meta.slug} has no Apple source URL`);
      assert.ok(meta.excerpt, `${meta.slug} has no excerpt`);
    }
    const color = getTopicBySlug("color");
    assert.ok(color);
    assert.ok(color.content.startsWith("<!-- hig-doctor:attribution -->"));
    const { body, snapshotDate } = splitAttribution(color.content);
    assert.equal(snapshotDate, "2025-02-02");
    assert.ok(body.startsWith("# Color"));
  });
});
