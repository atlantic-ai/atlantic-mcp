# Distribution and official submission status

Current status: local release candidate verified end-to-end against local Factory API/Web (`218` canonical customer actions / `223` MCP tools) with real `codex-cli 0.173.0` and `2.1.332 (Claude Code)` over OAuth + Streamable HTTP. Not yet submitted or accepted in official OpenAI/Claude public directories. The reserved origin is `atlantic-ai/atlantic-mcp`; availability must be checked again immediately before creation. npm is not published and registry availability has not been asserted.

Direct GitHub release distribution is independent of marketplace acceptance. Build emits a single-file Node helper, separate Codex/Claude native ZIPs, versioned wrapper sources and SHA256SUMS. Preserve the release source SHA and an independently captured checksum receipt. A same-channel checksum is not a signature.

Before publication, run OS CI, both real native OAuth flows and full product action parity, negative approval/tenant/revocation/input tests and independent review. Confirm the public source license rather than assuming an open-source grant. Confirm live privacy/terms/support URLs and publisher identity/domain. Review plugin artwork and directory metadata. No official submission should claim an unavailable reviewer account, callback, test evidence or integration ID.

For OpenAI, the portable root manifest uses the published Agent Plugins schema and DCR OAuth declaration. Submit the remote HTTPS endpoint through the current **With MCP** path. Registered integration IDs and any reviewer credentials must be supplied through the secure portal, never fabricated or committed. Universal-directory acceptance differs from local Codex marketplace installation.

For Claude, validate `.claude-plugin/plugin.json` and `.mcp.json` with the actual installed `claude plugin validate --strict`. Directory-profile checks and portal policy review are additional requirements. Native validation does not prove acceptance. The package currently deliberately leaves licensing, final privacy URL, artwork and reviewer/publisher materials as explicit submission work.

Primary sources checked 2026-11-14:

- https://developers.openai.com/plugins/build/plugins
- https://developers.openai.com/plugins/deploy/submission
- https://code.claude.com/docs/en/plugins-reference
- https://code.claude.com/docs/en/mcp

Actual local CLI help and end-to-end live MCP execution were checked for Codex `0.173.0` and Claude Code `2.1.332` (floor `0.167.2` / `2.1.323` retained). Future client versions need requalification if command output or configuration semantics change.
