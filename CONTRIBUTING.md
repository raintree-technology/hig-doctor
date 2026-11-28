# Contributing

## Requesting a change

Open an issue at https://github.com/raintree-technology/hig-doctor/issues/new for new skills, audit rules, MCP tools, or content corrections.

## Working on skills

### Improving an existing skill

1. Read `SKILL.md` and its `references/` files end to end.
2. Check reference content against Apple's live HIG for drift. Update only what has changed.
3. Preserve the attribution block and canonical `source:` URL in the frontmatter.
4. Bump `version` in the skill's frontmatter (minor for content, major for structure).

### Adding a new skill

Create the directory, write a `SKILL.md` under 500 lines with required sections, and add reference files under `references/`. Every skill must include:

- **Frontmatter** ([Agent Skills spec](https://agentskills.io/specification) fields only): `name` (matches the directory, kebab-case, `hig-` prefix), `description` (under 1024 chars; say when to use it, then name the neighboring skills with "For X, see hig-y"), `license`, and `metadata.version` (semver).
- **Body sections**: Key Principles, Reference Index, Check existing code, Output Format, Questions to Ask, Related Skills.
- **Context-check hint**: `Read .agents/apple-design-context.md (or the older .claude/apple-design-context.md) before asking questions.`

```
skills/hig-your-topic/
├── SKILL.md
└── references/
    ├── topic-a.md
    └── topic-b.md
```

After editing, run the validator:

```bash
node scripts/validate-skills/cli.mjs . --verbose --strict
```

### Running the legal-hardening pass

Reference files have a uniform attribution block and must not embed Apple-hosted images. If a re-scan adds new files or content, run:

```bash
bun scripts/legal-hardening.ts
```

The script is idempotent and rewrites the attribution block in place.

## Working on the MCP server

Source: [packages/mcp/](packages/mcp/)

### Adding a tool

1. Add a new tool entry to the `ListToolsRequestSchema` handler with name, description, and JSON Schema for `inputSchema`.
2. Add the matching branch to the `CallToolRequestSchema` handler.
3. Validate inputs (use `assertSlug` for path-safe identifiers).
4. Test with a stdio handshake:

```bash
cd packages/mcp
printf '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"0"}}}\n{"jsonrpc":"2.0","method":"notifications/initialized"}\n{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"your_tool","arguments":{}}}\n' | bun src/index.ts
```

## Before opening a PR

```bash
bun run validate
```

## Releasing

Each surface versions independently:

| Surface | Version lives in | Tracks |
|---------|------------------|--------|
| Audit engine (`@raintree-technology/hig-doctor-core` on npm) | `packages/core/package.json` | Embeddable audit engine |
| Audit CLI (`hig-doctor` on npm) | `packages/cli/package.json` | CLI + audit engine |
| MCP server (`hig-mcp` on npm) | `packages/mcp/package.json` | MCP server |
| Skill content | each `SKILL.md` `version` | HIG reference corpus only |
| Plugin marketplace | `.claude-plugin/marketplace.json` | Claude Code plugin |

### Publishing an npm package

Packages publish from GitHub Actions with npm trusted publishing (OIDC and provenance, no long-lived token).

1. Bump `version` in that package's `package.json`.
2. Add a dated entry under that package in the root `CHANGELOG.md`.
3. Open a PR; merge once CI is green.
4. Tag the merge commit and push the tag. The prefix selects the package; the version must match the manifest:
   - Audit engine → `hig-core-v<version>` (e.g. `hig-core-v0.1.1`) → runs `publish-hig-core.yml`
   - Audit CLI → `hig-doctor-v<version>` (e.g. `hig-doctor-v1.2.0`) → runs `publish-hig-doctor.yml`
   - MCP server → `hig-mcp-v<version>` (e.g. `hig-mcp-v0.2.0`) → runs `publish-hig-mcp.yml`

```bash
git tag hig-doctor-v1.2.0 && git push origin hig-doctor-v1.2.0
```

A bare `vX.Y.Z` tag publishes nothing. Each workflow also runs from `workflow_dispatch`, and refuses a tag that mismatches the manifest or a version already on npm.

## PR checklist

- [ ] Skill `name` matches directory name, `hig-` prefix, valid kebab-case
- [ ] Skill `description` includes trigger phrases and cross-references
- [ ] `SKILL.md` is under 500 lines
- [ ] Reference index table covers all files in `references/`
- [ ] Audit rules have tests and a clear `pattern` name
- [ ] Concern severity is classified (critical/serious in the allow-set, moderate otherwise)
- [ ] MCP tool descriptions include when to use the tool
- [ ] Skill `version` bumped for content changes
- [ ] No new Apple-hosted image URLs (run `bun scripts/legal-hardening.ts`)
- [ ] `bun run validate` passes
