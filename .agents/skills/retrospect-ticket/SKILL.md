---
name: retrospect-ticket
description: Explain what shipped in a merged Linear ticket, which code layers
  changed and why, and the engineering principles behind those changes. Use when
  asked for a retrospective or a walkthrough of completed work such as "what did
  we build in PROJ-123?"
---

> Usage: `$retrospect-ticket PROJ-NNN`

Run this optional retrospective only on request after merge, even in a later session. Use a background task if supported and return the result in chat when ready. Otherwise answer directly in this chat. Never delay merge, cleanup, or the next ticket for a retrospective.

Keep this read-only. Leave the repository, ticket, and pull requests unchanged.

**Argument guard.** The ticket argument is `<ticket-id>`. Before anything else, confirm it is a single well-formed ticket id — `<PREFIX>-<number>` (e.g. `PROJ-312`). If it is empty, multi-word, or otherwise malformed (argument substitution can mangle multi-word invocations), do not use it verbatim: recover the intended id from the invocation text or the recent conversation. When the recovery is unambiguous, state which id you recovered and repeat that id in the final message so the user can catch a wrong guess. When several ids are plausible, or none can be recovered, ask the user: which ticket did you mean? — present the options and wait for their answer before continuing. Display the candidate ticket ids you found in the message body immediately before this question — asking without displaying it is non-compliant; never rely on earlier mid-turn text, and keep the question text itself short. A malformed id must never reach backend calls, branch names, or commit messages.

## 1. Check what shipped

- fetch the ticket with the Linear MCP **get_issue** tool (`id: <ticket-id>`, `includeRelations: true`). This first Linear call doubles as the backend preflight: if the tool is missing or the call errors, **stop and tell the user** what the workflow needs — a Linear MCP server connected in your tool, exposing get_issue / list_issues / list_comments / list_milestones / save_issue / save_comment. Do not reconstruct ticket state from git alone and continue; a missing work artifact is recoverable; a missing backend is not.

- list the ticket's comments with the Linear MCP **list_comments** tool (`issueId: <ticket-id>`) and find the one containing `<!-- ticket-flow:state v1 -->` — that is the work artifact. Look for pull request links and commit IDs in the ticket and closing comments even if the work artifact is missing. If needed, search with `gh pr list --state merged --search "<ticket-id>"`.
- Confirm each relevant pull request was merged with `gh pr view <PR> --json state,url,mergeCommit`. Read `gh pr diff <PR>`, including tests, or inspect the recorded commits if the diff is unavailable. Limit the summary to this ticket's changes. You don't need the original branch or a checkout of the latest code.
- Treat plans as intent. If you cannot verify a change, say so. If nothing has merged, report that and stop.

## 2. Write the retrospective

Identify the ticket and link the merged pull requests or cite the commits. Answer in plain language under three headings.

1. **What we built** — Explain the original problem and what users or developers can do differently now. Separate delivered work from anything deferred.
2. **Which layers changed and why** — Follow the behavior through the code. For each layer that changed, point to a relevant file, explain its job, and show why the change belonged there.
3. **Engineering practices and principles** — Explain each principle through a specific decision or test from this ticket. Describe the risk it addressed or the trade-off it involved.
