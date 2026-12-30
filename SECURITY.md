# Security

The remote endpoint is `https://api.getatlantic.ai/mcp`. Secure browser input uses `https://app.getatlantic.ai/mcp/input/<id>`, with a server-returned UUID. Authenticate through native OAuth; never copy bearer tokens into MCP configuration or the helper. Native clients own their credential storage. The helper invokes native commands and never opens those stores.

The helper uses subprocess argument arrays with shell execution disabled. It preserves native approval settings and preflights all selected host registrations before writes. Conflicting URLs, transports or scopes fail closed. Configuration inspection output is captured privately and is not printed by the helper. Native OAuth interaction is delegated to the native client and its browser.

Release downloads require an explicit version and independently captured SHA256. Artifacts are not code-signed. Review the downloaded wrapper and verify its provenance before running it. Do not trust a hash obtained through the same compromised channel as its payload. A failed digest does not execute or install the downloaded code.

Uninstall removes a matching native registration and clears its local OAuth state using the native client. If that logout fails, the registration is kept so the credentials can still be cleared, and the helper reports the failure. Server-side grant revocation is a distinct action available in secure MCP settings. A closed local client does not stop cloud work; cancel the durable job through Atlantic when that is the intended effect.

Report a suspected vulnerability privately via https://getatlantic.ai/security or `security@getatlantic.ai`. Never include credentials, customer data, or full private logs in a public GitHub issue.
