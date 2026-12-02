# Agent selection

| Agent | Assign when | Evidence required |
| --- | --- | --- |
| Claude Code | Existing-shell discovery and end-to-end implementation | Authorized checkout, baseline test run and reviewable branch |
| Codex | Independent QA or primary build fallback | Same base/head, test access and reproducible findings. Use a separate reviewer if Codex builds. |
| Devin AI | Bounded follow-up ticket with independent acceptance | Confirm repo integration, task ownership, test commands and PR permissions |
| Grokbot | Draft backlog or synthesize non-sensitive research | Confirm the exact tool and sources. Verify repo and test access before assigning code. |
| Instinct | Coordinate queued work and founder decisions | Confirm the exact tool, audit trail and approval controls. Limit permissions to the assigned role. |
| T3 Code | Local scoped implementation or review | Verify the configured provider, workspace isolation, test execution and diff export |

Before assignment, verify actual workspace permissions, branch isolation, ability to execute tests, artifact handoff, data policy and approval boundaries. Pick the narrowest role that can deliver the required evidence.
