import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const workflows = readdirSync(new URL("../.github/workflows", import.meta.url))
  .filter((f) => f.endsWith(".yml"))
  .map((f) => `.github/workflows/${f}`);
const actions = ["action.yml", ".github/actions/publish-npm/action.yml"];

test("third-party actions are pinned to commit SHAs", () => {
  for (const file of [...workflows, ...actions]) {
    for (const line of read(file).split("\n")) {
      const ref = line.match(/^\s*-?\s*uses:\s+(\S+)/)?.[1];
      if (!ref || ref.startsWith("./")) continue;
      assert.match(ref, /@[0-9a-f]{40}$/, `${file}: unpinned ${ref}`);
    }
  }
});

test("workflows default to read-only contents", () => {
  for (const file of workflows) {
    assert.match(read(file), /\npermissions:\n\s+contents: read\n/, `${file}`);
  }
});

test("npm publishing uses OIDC trusted publishing, never a token", () => {
  for (const file of workflows.filter((f) => f.includes("publish-"))) {
    const content = read(file);
    assert.match(content, /id-token: write/, file);
    assert.match(content, /uses: \.\/\.github\/actions\/publish-npm/, file);
    assert.doesNotMatch(content, /NODE_AUTH_TOKEN|NPM_TOKEN/, file);
  }
  assert.match(read(actions[1]), /npm publish --provenance --access public/);
});

test("MCP Registry metadata stays valid", () => {
  const server = JSON.parse(read("packages/mcp/server.json"));
  assert.ok(server.description.length <= 100, "MCP Registry description exceeds 100 characters");
});

test("published CLI and MCP packages have no runtime dependencies", () => {
  for (const file of ["packages/cli/package.json", "packages/mcp/package.json"]) {
    assert.deepEqual(JSON.parse(read(file)).dependencies ?? {}, {}, file);
  }
});
