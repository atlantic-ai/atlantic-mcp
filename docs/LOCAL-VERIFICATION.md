# Local distribution verification

2026-11-14, macOS, Node 22.22.0. New repository initialized on `main`; no origin, commit, public repository or release was created by this task.

- `npm test`: 17/17 contract tests passed, including native argument arrays, fresh/existing/both registrations, name and scope conflicts, old-client diagnostics, no credential-output leakage, isolated real-process stubs, integrity mismatch denial, atomic helper replacement and Unix wrapper execution only after independently supplied matching SHA256.
- `npm run build`: single-file helper, separate native Codex/Claude ZIPs, wrapper sources and SHA256SUMS generated under ignored `dist/`.
- `node --check dist/atlantic.mjs`, helper `--version`/`--help`, `sh -n install.sh`, and `unzip -t` for both packages passed.
- `npm run test:native`: actual Codex 0.167.2 and Claude Code 2.1.323 configured/read/removed isolated loopback fixtures while preserving unrelated registrations; Claude strict plugin validation passed; Codex local marketplace registration and native plugin installation passed. Receipt: ignored `dist/native-verification.json`.
- Native tests used dedicated supported `CODEX_HOME` / `CLAUDE_CONFIG_DIR` roots. No user HOME override, copied credentials or real user configuration changes. Native logout of an unauthenticated loopback fixture also returned success for both installed clients.
- OAuth deliberately omitted in native fixture tests. These checks are not full product/client parity, real-account OAuth, remote endpoint health or official marketplace acceptance evidence.
- PowerShell was unavailable locally. PowerShell parser and local-fixture wrapper execution checks plus macOS/Linux/Windows contract/build CI are supplied but have not run on their intended CI hosts. OS support must not be claimed from these mocks alone.

Current secure input contract is `https://app.getatlantic.ai/mcp/input/<uuid>` and the initial context tool is `atlantic_get_context`. Publication and direct release commands wait for the coordinator's full product parity gate. Remaining official submission materials are listed in `SUBMISSION.md`.
