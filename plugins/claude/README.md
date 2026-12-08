# Atlantic for Claude Code

Use Atlantic Software Factory through authenticated remote MCP tools (`https://api.getatlantic.ai/mcp`). Start with `atlantic_get_context`, explicitly select your organization, and use the advertised tools to start and follow durable cloud work — including previews, QA verification, and ready pull requests. Sensitive actions require Atlantic's secure browser approval; never auto-merge. Sign in through native OAuth, preserve native host approvals, and use secure browser inputs for secrets, files, and payment consent.

## Install

```text
/plugin install atlantic --marketplace atlantic-ai/atlantic-mcp
```

Or connect directly via Claude Code CLI:

```sh
claude mcp add --transport http --scope user atlantic https://api.getatlantic.ai/mcp
claude mcp login atlantic
```

## Links

- Website: https://getatlantic.ai
- [Privacy Policy](https://getatlantic.ai/privacy)
- [Terms of Service](https://getatlantic.ai/terms)
- [Security](https://getatlantic.ai/security)
