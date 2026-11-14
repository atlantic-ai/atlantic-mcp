# Distribution and official submission status

Current status: local candidate, not published, not submitted, not accepted. Public repository creation and release publication wait for the coordinator's complete product parity gate. The reserved origin is `atlantic-ai/atlantic-mcp`; availability must be checked again immediately before creation. npm is not published and registry availability has not been asserted.

Direct GitHub release distribution is independent of marketplace acceptance. Build emits a single-file Node helper, separate Codex/Claude native ZIPs, versioned wrapper sources and SHA256SUMS. Preserve the release source SHA and an independently captured checksum receipt. A same-channel checksum is not a signature.

Before publication, run OS CI, both real native OAuth flows and full product action parity, negative approval/tenant/revocation/input tests and independent review. Confirm the public source license rather than assuming an open-source grant. Confirm live privacy/terms/support URLs and publisher identity/domain. Review plugin artwork and directory metadata. No official submission should claim an unavailable reviewer account, callback, test evidence or integration ID.

For OpenAI, the portable root manifest uses the published Agent Plugins schema and DCR OAuth declaration. Submit the remote HTTPS endpoint through the current **With MCP** path. Registered integration IDs and any reviewer credentials must be supplied through the secure portal, never fabricated or committed. Universal-directory acceptance differs from local Codex marketplace installation.

For Claude, validate `.claude-plugin/plugin.json` and `.mcp.json` with the actual installed `claude plugin validate --strict`. Directory-profile checks and portal policy review are additional requirements. Native validation does not prove acceptance. The package currently deliberately leaves licensing, final privacy URL, artwork and reviewer/publisher materials as explicit submission work.

Primary sources checked 2026-11-14:

- https://developers.openai.com/plugins/build/plugins
- https://developers.openai.com/plugins/deploy/submission
- https://code.claude.com/docs/en/plugins-reference
- https://code.claude.com/docs/en/mcp

Actual local CLI help was checked for Codex 0.167.2 and Claude Code 2.1.323. The version floor is conservative. Future client versions need requalification if command output or configuration semantics change.
