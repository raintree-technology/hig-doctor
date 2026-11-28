# Security policy

## Reporting a vulnerability

Report privately through a [security advisory](https://github.com/raintree-technology/hig-doctor/security/advisories/new),
not a public issue. Include reproduction steps, affected versions, and impact. We aim
to acknowledge reports within 5 business days.

## Scope

In scope:

- **Audit CLI** (`hig-doctor`), **MCP server** (`hig-mcp`), and **core package**
  read caller-supplied paths. The scanner skips symlinks, caps file size, and bounds
  recursion depth. Path traversal, sandbox escape, or denial of service that gets
  past those guards is in scope.
- **GitHub Action** runs in consumers' CI. Command injection or privilege
  escalation through its inputs is in scope.

Apple HIG reference content is out of scope (see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).

## Supported versions

Fixes ship in the latest version of `hig-doctor`, `hig-mcp`, and
`@raintree-technology/hig-doctor-core`. Older versions are not maintained.
