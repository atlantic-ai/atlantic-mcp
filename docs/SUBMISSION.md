# Distribution and official submission status

Current status: live production remote MCP server deployed at `https://api.getatlantic.ai/mcp` (OAuth 2.1 + PKCE `S256` + DCR + RFC 9728 metadata, `218` canonical customer actions / `223` MCP tools) and verified with real `codex-cli 0.173.0` and `2.1.332 (Claude Code)` as well as cross-OS CI (`macos-latest`, `ubuntu-latest`, `windows-latest`).

## Package validation status

- **Claude Code (`plugins/claude`):** Passes `claude plugin validate --profile directory ./plugins/claude` with 0 errors and 0 warnings (MIT `LICENSE`, 512x512 square PNG at `.claude-plugin/icon.png`, `privacyPolicyUrl: https://getatlantic.ai/privacy`, `homepage: https://getatlantic.ai`).
- **OpenAI / Codex (`plugins/codex`):** Root `plugin.json` (Agent Plugins schema 1.0.0), `mcp.json` (`streamable-http` + `com.openai` DCR OAuth), `.codex-plugin/plugin.json`, `skills/atlantic/SKILL.md`, and 512x512 PNG at `assets/icon.png`, bundled into `atlantic-codex-0.1.1.zip`.
- **Tool safety annotations:** Every MCP tool advertises explicit `readOnlyHint`, `destructiveHint`, `idempotentHint`, and `openWorldHint` annotations.

## Portal submission steps (operator-owned)

Official listings are submitted and published through the authenticated vendor portals (not automated via unauthenticated APIs):

1. **Anthropic Claude Directory (`https://claude.ai/directory/manage`):**
   - Submit **Plugin bundle** pointing to public repository `https://github.com/atlantic-ai/atlantic-mcp`, subfolder `plugins/claude` (and/or **MCP connector** at `https://api.getatlantic.ai/mcp`).
2. **OpenAI Plugin Directory (`https://platform.openai.com` -> Plugins):**
   - Select verified Atlantic organization identity and upload `atlantic-codex-0.1.1.zip` from release `v0.1.1`.
   - Supply privacy (`https://getatlantic.ai/privacy`), terms (`https://getatlantic.ai/terms`), security (`https://getatlantic.ai/security`), and reviewer test account credentials through the portal's private review fields.
