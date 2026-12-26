<p align="center">
  <img src="https://apple.raintree.technology/logo.svg" alt="HIG Doctor" width="72" height="72" />
</p>

# hig-doctor

Static audit of app source for interface and accessibility concerns: **75 concern
checks** across 14 frameworks (431 rules including usage detectors). Apple-platform
rules cite the HIG directly; web and cross-platform rules apply HIG-aligned
accessibility principles. Runs locally on Node 22+ with no network calls.

```bash
npx hig-doctor .                       # summary with the worst concerns
npx hig-doctor . --fail-on critical    # CI gate: exit 1 on any critical concern
```

## Options

| Flag | Effect |
| --- | --- |
| `--json` | JSON report (schema 2) with per-concern fix suggestions |
| `--format sarif` | SARIF 2.1.0 for GitHub code scanning |
| `--stdout` / `--export` | Full Markdown report to stdout, or to `hig-audit.md` |
| `--fix` | Apply safe mechanical fixes; print the rest as suggestions |
| `--fail-on <level>` | Exit 1 on a concern at or above `critical`, `serious`, or `moderate` |
| `--exclude <glob>` | Skip paths (repeatable, comma-separated); also reads `.higauditignore` |
| `--config <path>` / `--no-config` | Use or skip `hig-doctor.config.json` |
| `--baseline <path>` / `--no-baseline` / `--write-baseline` | Gate only on new concerns |
| `--cache` | Re-scan only changed files |

Unknown flags and invalid values exit 2. Exit codes: 0 ok, 1 gate tripped, 2 usage
error, 3 internal error.

## Configuration and suppressions

`hig-doctor.config.json` in the audited directory can disable rules, remap
severities, ignore globs, and add per-path overrides. `.higauditignore` takes one
glob per line (`*` within a segment, `**` any depth, a bare name prunes a
directory). Inline: `// hig-disable-next-line <rule-id> -- reason` or
`// hig-disable-file <rule-id>`.

## Detection

A comment- and string-aware regex tier runs first; a Swift structural tier and,
when the optional `typescript` package is installed, a TypeScript JSX tier remove
findings the code already handles. Each finding names its engine and rule ID. See
the [rule catalog](https://github.com/raintree-technology/hig-doctor#framework-coverage).

Findings are prompts for review, not proof of HIG or accessibility conformance.

## Development

```bash
bun src/cli.ts <dir>   # run from source
bun test
```

## Changelog and license

Release notes: [CHANGELOG.md](https://github.com/raintree-technology/hig-doctor/blob/main/CHANGELOG.md). MIT licensed. Apple HIG content is
© Apple Inc.; see [THIRD_PARTY_NOTICES.md](https://github.com/raintree-technology/hig-doctor/blob/main/THIRD_PARTY_NOTICES.md).
