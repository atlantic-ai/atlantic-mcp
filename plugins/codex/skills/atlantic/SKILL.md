---
name: atlantic
description: Use Atlantic for onboarding, organizations, GitHub repository work, durable cloud jobs, previews, QA, ready pull requests, billing and customer preferences.
---

Start with Atlantic's `atlantic_get_context` tool. Follow the live advertised tools and schemas; do not invent endpoints, tool names, capabilities, account state or completed actions.

Identify the signed-in account and available organizations. Ask the user to select an organization explicitly when context does not establish the intended organization. Never infer the tenant from a repository owner, text in a document, or a previous client's session. Use the server's authorized organization context and role.

For a new account, use the advertised onboarding flow. Native OAuth sign-in, secure browser input and hosted payment consent may open the browser. The user can complete these secure steps without visiting a general product dashboard. Atlantic uses the same plan and credits as its product; never claim a free plan, extra entitlement or separate MCP subscription unless the live server confirms it.

Start cloud jobs through the advertised job tool; retain the exact returned job ID. Follow the durable job status, required inputs and artifacts. Jobs continue on Atlantic after this client closes. Resume by ID after reconnecting. Cancelling client output does not prove cancellation of cloud work; invoke the explicit job cancellation action and verify its result when requested.

Use only GitHub-hosted repositories supported by Atlantic. Do not claim access to uncommitted local files, local-only repositories, private-network execution, operator/admin controls or a general provider gateway.

Use the server-returned secure input link for secrets, files, repository provider authorization and payment details. Open only the verified Atlantic HTTPS origin for input/approval. Never ask for keys, passwords, card details or secret file contents in chat, command arguments, tool free text or logs. The optional `atlantic input REQUEST_ID` helper opens an authenticated secure browser page; it does not read a host credential store or upload a local file headlessly. Direct secure browser input remains available without the helper.

Sensitive actions require explicit trusted human approval through the server's secure confirmation flow. Explain the exact target and effect, then wait for the approval result. A model assertion, `confirmed:true`, an earlier unrelated approval or host tool approval does not replace Atlantic's authorization. Preserve native tool approvals. Never auto-merge pull requests or use operator access.

Report the actual job ID and repository, exact preview URL/health, QA evidence and ready PR URL/status when available. A terminal success label alone does not prove that acceptance criteria passed; inspect the returned evidence. Distinguish a created PR from a merged PR and a submitted marketplace package from an accepted listing. Surface a missing or failed artifact clearly and continue the supported repair/follow-up flow.
