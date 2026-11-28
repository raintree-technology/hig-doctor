import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { request } from "node:http";
import { join } from "node:path";

let fixtureFile: string;
let fixtureDir: string;

beforeAll(async () => {
  fixtureDir = await mkdtemp(join(tmpdir(), "hig-mcp-fix-"));
  fixtureFile = join(fixtureDir, "swatch.swift");
  await writeFile(fixtureFile, ".foregroundColor(.red)\n");
});

afterAll(async () => {
  await rm(fixtureDir, { recursive: true, force: true });
});

type ToolResult = {
  tools?: Array<{ name: string }>;
  content?: Array<{ type: string; text: string }>;
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
};

const initialize = {
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo: { name: "test", version: "0" },
  },
};

/** Run one request (id 2) against a fresh stdio server and return its result. */
async function rpc(method: string, params: Record<string, unknown>): Promise<ToolResult | undefined> {
  const proc = Bun.spawn(["bun", "src/index.ts"], { stdin: "pipe", stdout: "pipe", stderr: "pipe" });
  for (const message of [
    initialize,
    { jsonrpc: "2.0", method: "notifications/initialized" },
    { jsonrpc: "2.0", id: 2, method, params },
  ]) {
    proc.stdin.write(`${JSON.stringify(message)}\n`);
  }
  proc.stdin.flush();

  const decoder = new TextDecoder();
  let buffered = "";
  try {
    for await (const chunk of proc.stdout) {
      buffered += decoder.decode(chunk, { stream: true });
      for (const line of buffered.split("\n")) {
        if (!line.trim()) continue;
        try {
          const message = JSON.parse(line) as { id?: number; result?: ToolResult };
          if (message.id === 2) return message.result;
        } catch {}
      }
    }
  } finally {
    proc.kill();
  }
  return undefined;
}

const callTool = (name: string, args: Record<string, unknown>) =>
  rpc("tools/call", { name, arguments: args });

describe("hig-mcp stdio server", () => {
  test("lists public tools", async () => {
    const result = await rpc("tools/list", {});
    const toolNames = result?.tools?.map((tool) => tool.name);
    expect(toolNames).toEqual([
      "hig_list_skills",
      "hig_lookup",
      "hig_search",
      "hig_audit",
      "hig_audit_file",
      "hig_explain_finding",
    ]);
  });

  test("hig_search ranks topics for a natural-language query", async () => {
    const result = await callTool("hig_search", { query: "minimum touch target size for buttons", limit: 5 });
    expect(result?.isError).toBeFalsy();
    const structured = result?.structuredContent as { results?: Array<{ skill: string; score: number }> };
    expect(Array.isArray(structured?.results)).toBe(true);
    expect(structured!.results!.length).toBeGreaterThan(0);
    expect(structured!.results![0].score).toBeGreaterThan(0);
  });

  test("hig_audit_file returns structured findings for a single file", async () => {
    const result = await callTool("hig_audit_file", { file: fixtureFile });
    expect(result?.isError).toBeFalsy();
    const structured = result?.structuredContent as {
      severities?: { moderate: number };
      findings?: Array<{ ruleId: string; fix: string | null }>;
    };
    const hit = structured?.findings?.find((f) => f.ruleId === "swift/hardcoded-color");
    expect(hit).toBeDefined();
    expect(hit!.fix).toBeTruthy();
  });

  test("hig_audit_file rejects relative paths", async () => {
    const result = await callTool("hig_audit_file", { file: "relative.swift" });
    expect(result?.isError).toBe(true);
    expect(result?.content?.[0]?.text).toContain("absolute path");
  });

  test("hig_explain_finding returns rule metadata and a reference excerpt", async () => {
    const result = await callTool("hig_explain_finding", { rule_id: "swift/hardcoded-color" });
    expect(result?.isError).toBeFalsy();
    const structured = result?.structuredContent as {
      rule?: { id: string; fix: string | null; hig: string };
      reference?: { topic: string } | null;
    };
    expect(structured?.rule?.id).toBe("swift/hardcoded-color");
    expect(structured?.rule?.fix).toBeTruthy();
    expect(structured?.reference?.topic).toBe("color");
  });

  test("hig_explain_finding suggests near matches for an unknown rule", async () => {
    const result = await callTool("hig_explain_finding", { rule_id: "swift/color" });
    expect(result?.isError).toBe(true);
    expect(result?.content?.[0]?.text).toContain("Unknown rule ID");
  });

  test("returns isError for invalid lookup slugs", async () => {
    const result = await callTool("hig_lookup", { skill: "../secrets" });
    expect(result?.isError).toBe(true);
    expect(result?.content?.[0]?.text).toContain("Invalid skill");
  });

  test("returns isError for invalid audit fail_on values", async () => {
    const result = await callTool("hig_audit", { directory: process.cwd(), fail_on: "none" });
    expect(result?.isError).toBe(true);
    expect(result?.content?.[0]?.text).toContain("Invalid fail_on");
  });
});

describe("hig-mcp HTTP server", () => {
  const port = 38000 + Math.floor(Math.random() * 1000);
  let proc: ReturnType<typeof Bun.spawn>;

  beforeAll(async () => {
    proc = Bun.spawn(["bun", "src/index.ts", "--http", String(port)], { stdout: "ignore", stderr: "pipe" });
    const decoder = new TextDecoder();
    let log = "";
    for await (const chunk of proc.stderr as ReadableStream<Uint8Array>) {
      log += decoder.decode(chunk);
      if (log.includes("listening")) break;
    }
  });

  afterAll(() => proc.kill());

  function post(path: string, host: string): Promise<number> {
    return new Promise((resolvePromise, reject) => {
      const req = request(
        {
          host: "127.0.0.1",
          port,
          path,
          method: "POST",
          headers: {
            host,
            "content-type": "application/json",
            accept: "application/json, text/event-stream",
          },
        },
        res => {
          res.resume();
          resolvePromise(res.statusCode ?? 0);
        },
      );
      req.on("error", reject);
      req.end(JSON.stringify(initialize));
    });
  }

  test("accepts loopback Host headers", async () => {
    expect(await post("/mcp", `127.0.0.1:${port}`)).toBe(200);
    expect(await post("/mcp", `localhost:${port}`)).toBe(200);
  });

  test("rejects other Host headers (DNS rebinding)", async () => {
    expect(await post("/mcp", "evil.example")).toBe(403);
    expect(await post("/mcp", `evil.example:${port}`)).toBe(403);
  });

  test("serves only /mcp", async () => {
    expect(await post("/mcpx", `127.0.0.1:${port}`)).toBe(404);
  });
});
