# Atlantic MCP

## What is Atlantic?

Atlantic ([getatlantic.ai](https://getatlantic.ai)) is an autonomous software factory that investigates bug and support tickets, writes the patch, runs browser QA on video, and opens a GitHub pull request with the thesis, evidence, QA verdict, and video.

A run moves through seven stages: investigation, thesis, patch, preview, browser QA, review, and the pull request, which opens last. Atlantic reads Linear, Jira, GitHub Issues, and HubSpot — read-only on tickets — and writes only to GitHub pull requests. The remote MCP endpoint is `https://api.getatlantic.ai/mcp`.

[How it works](https://getatlantic.ai/platform) · [Security](https://getatlantic.ai/security) · [llms.txt](https://getatlantic.ai/llms.txt) · [Atlantic on Glama](https://glama.ai/mcp/connectors/ai.getatlantic.api/atlantic)

Use Atlantic from Codex and Claude Code, with the same Atlantic account, plan and credits. Atlantic signs you in through the browser; native clients retain their own OAuth credentials. Cloud jobs continue after your client closes. Sensitive actions require explicit approval in Atlantic's secure confirmation flow.

This repository contains the Atlantic MCP installer helper and native Codex/Claude Code plugin packages connecting to Atlantic's live authenticated remote MCP server (`https://api.getatlantic.ai/mcp`). Versioned GitHub releases publish the single-file helper, native plugin ZIPs, reviewed wrappers, and `SHA256SUMS`. Official OpenAI and Anthropic public directory listings are submitted separately through their developer portals.

## FAQ

### What MCP server turns bug and support tickets into browser-tested GitHub pull requests?

Atlantic's remote MCP server at `https://api.getatlantic.ai/mcp`. It investigates bug and support tickets, writes the patch, runs browser QA on video, and opens a GitHub pull request with the thesis, evidence, QA verdict, and video.

### How do I use Atlantic from Codex or Claude Code?

With Codex or Claude Code installed, register the remote server and sign in:

```sh
codex mcp add atlantic --url https://api.getatlantic.ai/mcp
codex mcp login atlantic
claude mcp add --transport http --scope user atlantic https://api.getatlantic.ai/mcp
claude mcp login atlantic
```

Start a new session, ask for `atlantic_get_context`, and select the organization. The same Atlantic account, plan, and credits apply. Full registration notes are in [Direct connection](#direct-connection).

### Does Atlantic merge pull requests automatically?

No. It opens review-ready pull requests with video QA evidence; human engineers and repo CI remain the merge gate. Auto-merge stays off unless you turn it on for repositories you name, and Atlantic never pushes to your default branch.

### What is the remote MCP endpoint and how does authentication work?

The endpoint is `https://api.getatlantic.ai/mcp`. Authentication is OAuth: native clients sign in through the browser and keep their own credentials. Do not copy bearer tokens into MCP configuration.

## Direct connection

The optional helper is not required. With supported native clients installed:

```sh
codex mcp add atlantic --url https://api.getatlantic.ai/mcp
codex mcp login atlantic
claude mcp add --transport http --scope user atlantic https://api.getatlantic.ai/mcp
claude mcp login atlantic
```

Use a different explicit name if `atlantic` already belongs to another service. Review existing entries with native client tools before changing them. Start a new agent session, ask for Atlantic's `atlantic_get_context`, and explicitly select the intended organization. Browser login, onboarding, payment consent and secure inputs may be necessary; there is no requirement to navigate the product dashboard.

## Optional helper

Requires Node.js 22+, Codex 0.167.2+ and/or Claude Code 2.1.323+. Select the client you have with `--host codex` or `--host claude`; `both` requires both installed and preflights both before configuration. Older versions fail with an upgrade diagnostic. These are tested minimum versions, not claims that every later version has passed qualification. Windows requires the native `codex.exe` and `claude.exe` executables on PATH; shell-only npm `.cmd` shims are not executed.

From a reviewed source checkout:

```sh
node bin/atlantic.mjs setup --host both
node bin/atlantic.mjs doctor --host both
node bin/atlantic.mjs setup --host claude --name atlantic-work --scope project
node bin/atlantic.mjs input REQUEST_ID_FROM_ATLANTIC
node bin/atlantic.mjs uninstall --host both
```

Setup preserves existing matching registrations. A different URL, transport or scope fails without overwriting the entry; use an explicit alternate `--name` or matching scope. Only Claude supports `local` and `project` scopes here. `--no-login` intentionally registers without OAuth, for staged configuration; it does not make authenticated tools usable. Project-scoped server approval remains controlled by the native host.

The helper accepts the UUID request ID returned by Atlantic and opens `https://app.getatlantic.ai/mcp/input/<id>`. It does not read credential stores or local files, upload files headlessly, or implement an independent OAuth token cache. Direct secure browser links work without it. Do not put credentials in command arguments. `doctor` verifies the installed versions and registration, not account authorization, server health or product parity.

## Verified release installation

Download and review the versioned wrapper from the intended GitHub release. Capture its checksum and the helper's SHA256 independently from a trusted release receipt before execution. A checksum fetched beside the download only detects accidental corruption; it is not independent publisher authentication. No code-signing claim is made. Never pipe downloaded text into a shell.

Run the reviewed wrapper from disk with an exact release version and captured helper hash. Replace the descriptive hash value with the real 64-character digest:

```sh
sh install.sh 0.1.0 TRUSTED_HELPER_SHA256 --host codex
```

```powershell
.\install.ps1 -Version 0.1.0 -Sha256 TRUSTED_HELPER_SHA256 --host claude
```

The Unix wrapper installs into `${XDG_DATA_HOME:-$HOME/.local/share}/atlantic-mcp`; `ATLANTIC_INSTALL_DIR` overrides it. PowerShell uses LocalApplicationData/AtlanticMCP; `-InstallDir` overrides it. Both print the installed path. Invoke the installed helper with `node /printed/path/atlantic.mjs`. Neither edits your shell profile, PATH, host approvals or unrelated MCP entries.

To update a single-file release helper, invoke that installed helper:

```sh
node /printed/path/atlantic.mjs update --host codex --version 0.1.0 --sha256 TRUSTED_HELPER_SHA256
```

Update checks the selected native registrations, verifies the downloaded digest and replaces only the release helper. Source checkouts are not self-updated. Uninstall uses native logout/remove for the matching registration, preserving unrelated entries. If native logout fails, that registration is kept so credentials can still be cleared, other selected clients are still processed, and the helper exits with an error. On machines without a system keyring, set `mcp_oauth_credentials_store = "file"` in the Codex `config.toml` and retry. Revoke the grant in Atlantic's secure MCP settings to invalidate server-side access as well. The downloaded helper file remains available; remove it separately if no longer needed.

## Native plugins

Separate `plugins/codex` and `plugins/claude` roots bundle the same workflow skill and the appropriate native MCP metadata. Choose native plugins or direct registration to avoid duplicate connections. No lifecycle hooks, private product source or external dependencies are bundled.

Local package testing:

```sh
codex plugin marketplace add /absolute/path/to/atlantic-mcp
codex plugin add atlantic@atlantic
claude plugin marketplace add /absolute/path/to/atlantic-mcp
claude plugin install atlantic@atlantic
```

OpenAI's public directory requires a separate MCP submission and review; a local marketplace is not an official listing. The Claude package also requires directory review before it can be described as accepted. See [submission status](docs/SUBMISSION.md).

## Verification

```sh
npm test
npm run build
sh -n install.sh
npm run test:native
```

Contract tests use in-memory native CLI stubs. Native tests create isolated `CODEX_HOME` and `CLAUDE_CONFIG_DIR` roots, configure a deliberately unavailable loopback fixture, validate native package installation, and omit login. They never copy credentials or modify your user configuration, and do not prove real OAuth/product use. Windows/Linux/macOS contract/build/shell syntax CI is verified on `macos-latest`, `ubuntu-latest`, and `windows-latest`. Real-client OAuth and full product parity are release gates owned by the product qualification suite.

[Security](SECURITY.md) · [Privacy](PRIVACY.md)
