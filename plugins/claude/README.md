# Atlantic Software Factory

Connect Claude to your Atlantic Software Factory workspace over authenticated remote MCP using OAuth 2.1 and PKCE.

## What this plugin does

- Inspect your authorized Atlantic organizations and connected GitHub repositories.
- Start and follow durable cloud engineering runs that continue even after your local client closes.
- Review live previews, browser QA verification results, and ready pull requests with configured reviewers.
- Check workspace summaries, Deep Wiki documentation, and plan credits.

## Getting started

After installing the plugin, sign in with your Atlantic account when prompted. Start a conversation by asking Claude to check your Atlantic account context and select the organization you want to work in.

## Security and approvals

Atlantic signs you in through native OAuth and stores no secrets in your workspace. Sensitive actions require explicit approval in Atlantic, and pull requests are never merged automatically without your repository settings.
