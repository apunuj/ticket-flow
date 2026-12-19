# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.8.0] - 2026-12-19

### Added

- **`retrospect-ticket`** runs on request after merge. It explains what shipped,
  why each code layer changed, and which engineering practices mattered. It can
  run in the background where supported and leaves the ticket and code unchanged.

- **APU-1102: portable feature records.** Four stateless JSON-stdin helpers provide
  canonical hashing, common v1 record validation, and exact immutable part round trips.
  Complete escaped wrappers respect configurable byte budgets; strict decoding and
  interruption fixtures preserve previous readable revisions. Packaged schemas and
  generated version-pinned invocation support non-Node consumer repositories.
  Tracker clients, feature conversations, publication and action gates remain later slices.

### Fixed

- **APU-1102: recoverable CLI packing.** Reject packed records whose escaped unpack
  request exceeds the 16 MiB input limit. Preparation checks a lower bound and
  finalization checks actual references and evidence before returning a descriptor.

- **APU-1045: directly executable Codex skills.** Codex `review-ticket` reviews the PR diff
  itself instead of telling the agent to run `/review`, which only the user can type. Codex
  usage lines, phase handoffs, and the overview skill name phases as `$skill-name` (or the
  `/skills` picker), since Codex registers no slash commands for repo skills. `TICKET-FLOW.md`
  adds a separate Codex line when Codex is configured, and `ticket-flow build` suggests each
  tool's own shortcut. Other tools keep their `/name` commands; merge-ticket's questions now
  say "run plan-fix".

## [0.7.0] - 2026-09-30

### Added

- **`review-plan`** deepens and revises Describe Ticket execution plans and PR fix plans
  against current code, regression risks and edge cases, layer boundaries, and verification
  depth, with concrete assertions and failure conditions to avoid false or shallow greens.

- **`execute-fix`** implements a confirmed fix plan on the existing PR, with test-first
  verification, scoped commits, resumable recording, and a mandatory code re-review handoff.
  `execute-ticket` remains focused on initial ticket implementation and shipping.

### Changed

- **`plan-fix` replaces `fix-ticket`.** It asks which findings to address and records a
  test-driven fix plan. `review-plan` revises it; the separate `execute-fix` implements it on the
  existing PR, preserves deferrals, and invalidates the old code-review verdict.
- Workflow guides and orchestration now include both plan-review handoffs. Work artifacts
  retain fix scope, fix tasks, and plan assessments separately from the original plan and
  PR review verdict. `ticket-flow upgrade` prunes the old generated skill from its manifest.

## [0.6.0] - 2026-09-12

### Added

- **Cursor and Codex support.** `tools:` now accepts `cursor` and `codex` alongside `claude`,
  `copilot`, and `opencode`.
  - **Cursor** gets one plain-markdown command per phase in `.cursor/commands/<name>.md`, an
    always-on project rule at `.cursor/rules/ticket-flow.mdc` (`alwaysApply: true`) that maps
    plain-language intent to a phase, and its MCP server in `.cursor/mcp.json`. Cursor has no
    built-in code review, so `review-ticket` carries the full checklist inline, as opencode's
    does.
  - **Codex** gets one skill per phase at `.agents/skills/<name>/SKILL.md` plus a `ticket-flow`
    overview skill, and its MCP server in `.codex/config.toml`. Codex picks a phase from the
    skill description, so — like Claude Code — it needs no always-on instructions file.
    `review-ticket` delegates to Codex's built-in `/review` against the PR's base branch.
  - Neither tool substitutes `$1`/`$ARGUMENTS` into its command files, so both render the ticket
    argument as a readable `<ticket-id>` placeholder that the existing argument guard recovers
    from the invocation text. A literal `$1` would otherwise reach the agent unexpanded.
  - `build` and `doctor` learned to read and append-merge a TOML MCP config for Codex, leaving
    every existing key and comment in `.codex/config.toml` untouched. No new dependency.
  - Codex reads repo-local skills only from the shared `.agents/skills/` directory and Cursor
    scans it too, so configuring both tools makes Cursor list each phase twice. `doctor` now has
    a `tool output paths` check that names this.

- **`ticket-flow add <tool>` and `ticket-flow remove <tool>`.** Agent choice is not a one-time
  decision — you exhaust a usage limit in one assistant and move to another mid-project.
  Switching is now one command instead of a config edit you have to remember. `add` updates the
  `tools:` list in `ticket-flow.config.yaml` (preserving its comments), generates that agent's
  format and MCP config, and leaves every other agent's files alone; it is idempotent and
  validates every id before writing anything, so a typo in a batch applies nothing. `remove`
  prunes the files that agent owned, cleans up directories left empty, refuses to empty the
  tools list, and leaves the agent's MCP config in place because that file holds your own
  settings.

- **`tools: all`.** Renders every tool ticket-flow supports — including ones added in later
  versions, since the value stays literal in the YAML rather than being expanded on write. Start
  that way with `ticket-flow init --all`. Whichever agent you open just works, at the cost of
  carrying every output directory in the repo.

- **`doctor` agent-coverage check.** Warns when an agent is set up in the repo (a `.cursor/`,
  `.codex/`, `.opencode/` directory, Copilot's own `.github/` paths) but ticket-flow is not
  generating its format, and names the exact `ticket-flow add` command to fix it. Detection is
  deliberately narrow — a plain `.github/workflows` is not read as Copilot.

### Changed

- **Clarifying questions are now asked inline, never through a question dialog.** In
  `describe-ticket` step 4 — and the matching Planner bubble in `orchestrate-ticket` — the
  summary, user stories, and acceptance criteria are written into the message body with the
  numbered questions as its last lines. A host that hides text preceding a tool call was leaving
  users answering questions about user stories they had never seen; the dialog is what made that
  possible, so it is gone from this step on every tool. Other questions (review depth, fix scope,
  merge gates, branch cleanup) still use each tool's native prompt.


## [0.5.1] - 2026-07-08

### Changed

- Posting review findings to the PR is now mandatory, not a user choice. `review-ticket` asks
  **only** for review depth (low/medium/high/max); it no longer asks whether findings go to chat
  only or also to the PR. The generated code-review invocation always passes `--comment` for
  Claude, and the opencode/copilot renders always post each finding as an inline PR review comment
  anchored to its `file:line` (`gh api …/pulls/<PR#>/comments`), so the "always posted" contract
  holds across all three tools. The step-5 durable-record and verdict notes drop their
  "if you chose them" conditionals. Backend-neutral; no new config keys.

- Tightened the `orchestrate-ticket` review-findings bubble to match the display guard already
  carried by plan ratification and `fix-ticket`'s scope confirmation: the fix/skip/defer question
  must display every finding — grouped blocking vs nice-to-have, each with `file:line` and a
  recommendation — in the message body immediately before the question; asking without displaying
  it is non-compliant, and it must never rely on earlier (possibly hidden) mid-turn text. Closes a
  gap where an orchestrated review could take a fix decision without reliably surfacing the
  sub-agent's findings first.

## [0.5.0] - 2026-07-08

### Changed

- Swept docs drift across generated prose, the CLI help, and the repo docs so they match
  shipped behavior. The `orchestrate-ticket` description and the onboarding orchestrate row now
  scope their bubbling to **mid-run** questions and name the kickoff model-split choice (unless
  pinned in config); the workflow guide and onboarding doc drop the inaccurate "five-phase"
  count (fix-ticket and orchestrate-ticket exist beyond the five); the onboarding
  invoke-directly list and the CLI `--help` lifecycle now name every skill including
  `fix-ticket` and `orchestrate-ticket`. README drops "ticket prefix" from the init-detects
  list (unset since 0.2.0) and notes that `upgrade` flags newly introduced optional keys inside
  existing blocks (e.g. `output.inlineArtifacts`) as review notes; CONTRIBUTING replaces the
  stale test count with "the full test suite" and adds `upgrade` to its CLI layout and
  exercise list. Docs/prose-only; backend-neutral; no new config keys.

- Closed a batch of backend/tool parity leaks and empty-config robustness gaps. Backend-specific
  vocabulary that shared templates render is now carried by adapter facts rather than hardcoded
  Linear terms: the priority scale (`priorityScale`), the group's date noun (`groupDateNoun`:
  target date vs end date), and its closed-status phrasing (`groupClosedStatuses`) each exist on
  both adapters and are spread into the composer context, so a Jira `next-ticket` reads "Highest
  > High > … > Lowest" and "end date" instead of Linear's scale and "target date". `describe-ticket`'s
  retrospective PR discovery routes through the `getAttachedPR` op, so Jira points at the
  development panel / remote links rather than Linear-style attachments. `attachPR`'s
  duplicate-skip is now an op-level clause on both adapters (Jira "linked", Linear "attached"),
  not a template rider. The onboarding doc lists tools by display name ("Claude Code", "GitHub
  Copilot") instead of the bare config id. A parity sweep asserts no backend's terms leak into
  the other's renders across all seven skills and three tools.

- Hardened config validation and operator feedback. Empty-string values that would render blank
  instructions — `git.baseBranch`, `test.command`, `conventions` items, `review.conventionChecks`
  items, and `backend.states.*` — now hard-fail at parse with the offending key path named
  (schema `minLength`). `ticket-flow doctor` warns on a half-configured orchestrate split (exactly
  one of `plannerModel` / `implementerModel` set, empty string counting as unset) and names the
  missing role. `ticket-flow upgrade` notes an `output` block that predates the `inlineArtifacts`
  key (defaults to on) and how to opt out — informational, no YAML mutation. `orchestrate-ticket`'s
  half-config prose reads "No complete configured split (both roles must be set)", carries a
  tool-neutral degrade for tools without a sub-agent primitive, and `review-ticket` normalizes a
  convention check's terminal punctuation.

- Resolved a batch of prose contradictions and unsatisfiable rules across the phase skills so
  every rule holds on real execution paths. `describe-ticket`'s well-specified path no longer
  deadlocks on a bare "wait for the user's answers" — the wait is conditional on having asked,
  and the well-specified branch routes straight to the plan. The final-message render mandate
  is scoped to turns that actually updated the work artifact (retrospective describes write
  none); `merge-ticket` adds a merge-local scope note for same-turn cleanup. `orchestrate-ticket`
  now resolves review depth itself (default **high**, per-run override) and passes it to the
  Planner — `review-ticket`'s "always ask" carves out an orchestrator-resolved depth; merge
  confirmation is a hard gate only when it isn't waived by the dormant-vs-live rule; the
  stacking escape hatch is reconciled with "one phase of one ticket at a time" and named a hard
  gate; the delegation contract's embedded-write exception is voided under orchestration; and
  the model-split persist offer fires only when the split came from the interactive ask.
  `execute-ticket`'s resume routes a clean-tree-with-open-PR to step 5 (not the mispointed step
  4), with an idempotency rider on each step-5 write, and its commit confirm now fires only when
  message phrasing or file attribution isn't obvious. `next-ticket` drops a stray "final" and
  aligns its recommendation instruction with the Output-shape `Recommend:` line. Prose-only;
  additive on all three tools; no new config keys.

- Every gate question is now self-contained, and every gate answer is guaranteed to be
  visible. The `ask` helper gains an optional `context=` that appends a tool-neutral clause
  mandating the context be **displayed in the message body immediately before the question** —
  context never rides inside the question string (it truncates on mobile and is swallowable
  mid-turn text). Applied across the workflow: `fix-ticket`'s scope confirm carries the full
  triage list; `merge-ticket`'s needs-changes / CI-failure / unresolved-thread asks each list
  their items, and the branch-deletion confirm shows the per-branch candidate set (which the
  pre-authorized path still displays before any delete); `execute-ticket`'s commit confirm
  shows the full proposed message. `describe-ticket` displays all three product-behavior parts
  with teeth, and after clarifications always displays the refined stories **and** the
  execution plan and STOPs for ratification — no trivial-clarifications escape — before any
  artifact write, branch checkout, or build; `orchestrate-ticket` folds plan ratification into
  its class-1 bubble, relays the Planner's summary/stories/ACs, and ratifies before writing the
  artifact. `describe` and `review` gain unconditional final-message floors (the stories+plan
  summary, and the verdict line with every blocking finding / uncovered criterion) that survive
  quiet mode. The shared argument guard now repeats the recovered id in the final message and
  asks with the candidate ids displayed when the recovery is ambiguous. No confirm's trigger
  point changed; additive on all three tools; no new config keys.

- `/orchestrate-ticket` no longer resolves the Planner/Implementer model split silently —
  model choice is a cost/quality decision the operator owns. Resolution order: **explicit
  per-run instruction > config > ask**. With both `orchestrate.plannerModel` and
  `orchestrate.implementerModel` set, runs use the configured split without asking; partial
  or absent config triggers a preset question (Split — recommended / All-strongest / Budget /
  Custom, via each tool's ask machinery) and the run does not proceed until answered. A
  per-run instruction wins for that run only, skips the question, and is never written back
  to config. The resolved model is pinned on each sub-agent spawn where the tool supports
  it; kickoff and boundary summaries always name which model ran each phase, and persisting
  the choice is offered only after the run completes — never a mid-run or silent config
  write. No new config keys.

### Fixed

- Clarified the 0.4.0 artifact visibility convention (`output.inlineArtifacts`): the inline
  artifact render must land in the turn's **final message**, after all backend writes and
  tool calls — a real run emitted it mid-turn, before the artifact-write/branch-checkout
  tool calls, and agent harnesses only reliably display a turn's final text, so the user saw
  nothing. Every phase skill (`describe`, `execute`, `review`, `fix`, `merge`) now ends on the
  render, never a bare receipt pointing at earlier, possibly-hidden text; `describe-ticket`
  additionally spells out the write-then-render sequencing corollary. No new config knob —
  correctness-only, tool-agnostic and backend-neutral.

## [0.4.0] - 2026-07-07

### Added

- Artifact visibility convention: every phase artifact is shown inline in chat after each
  artifact write and mirrored to the PR (a synced `## Work artifact` body section; the review
  verdict is also posted on the PR), not just persisted on the ticket. New config knob
  `output.inlineArtifacts` (default `true`) suppresses the inline echo when set to `false`;
  ticket/PR persistence is unaffected.
- `orchestrate-ticket` now carries the proven multi-PR batch playbook: the orchestrator
  verifies independently (re-runs the test gate on the exact pushed tip, reads each CI
  check's conclusion individually), deferred review findings accumulate in one numbered
  deferred-findings ticket per batch referenced from PR bodies, the Planner spot-verifies
  each applied fix before re-review concludes, a stacked-PR escape hatch (branch off the
  blocker, `rebase --onto` after it merges) covers externally held merges, standing merge
  authority distinguishes dormant (flag-gated, deploys inert) from live changes, and a
  sub-agent brief contract binds delegated work to the ratified plan, scope boundary,
  gates, and a structured return.
- New `createTicket` backend op on both backends (Linear `save_issue`, Jira
  `create-issue`), backing the batch deferred-findings ticket.
- `init` now detects Maven (`mvn test`), Gradle (`./gradlew test` / `gradle test`), pytest,
  Go (`go test ./...`), and Cargo (`cargo test`) test commands in addition to npm and Make.
  `init --defaults` prints a visible warning instead of silently baking in `npm test` when
  no stack is detectable.
- README: documents conversational bootstrap (a coding agent can run init/build/doctor for
  you), adds an Orchestrate Mode section (roles, config, the two user gates, the batch
  playbook) and the orchestrate-ticket row to the skill/intent tables, and clarifies that
  usage is npx-only — no npm files are written into consumer repos (Java/Python safe).

## [0.3.0] - 2026-07-06

Hardening from the APU-715 postmortem, plus the orchestrate skill.
(Backfilled section — this release was tagged without a changelog entry.)

### Added

- `ticket-flow upgrade`: version-aware regeneration with a `.ticket-flow.manifest.json`,
  a git-status drift guard for hand-edited generated files, manifest-scoped orphan pruning,
  and commented config-block migration; `doctor` warns when the pack predates the running
  version.
- `/orchestrate-ticket`: multi-ticket, multi-model orchestration (`argMode: all`) with an
  optional `orchestrate.plannerModel`/`implementerModel` config block.
- Delegation contract: sub-agents return data; the orchestrator performs and verifies every
  backend write. Phase-gate checkpoints, write receipts on every mutating backend op, an
  argument guard, and a backend MCP preflight in every skill.

### Fixed

- Comment discovery goes through `list_comments` (Linear `get_issue` returns no comments);
  rendering fixes across tools.

## [0.2.0] - 2026-07-06

### Changed

- `init` no longer prompts for a ticket prefix or backend project. `project.ticketPrefix` and
  `backend.project` are now optional config knobs: the generated skills resolve the active
  project from the backend and read the ticket prefix from ticket ids at runtime. Set either in
  `ticket-flow.config.yaml` to pin it.

## [0.1.0] - 2026-07-06

Initial release.

### Added

- `ticket-flow init` interactive setup wizard that detects sensible defaults
  from the repo (project name, base branch, ticket prefix, test command);
  `--defaults` skips prompts and `--force` overwrites an existing config.
- `ticket-flow build` renders the six lifecycle phases (next, describe, execute,
  review, fix, merge) into each configured tool's native format, scaffolds the
  backend MCP config, and writes a repo-level `TICKET-FLOW.md` guide.
- `ticket-flow check` validates the config and reports backend/tool requirements.
- `ticket-flow doctor` preflight checklist for config, git, `gh`, generated
  files, and MCP setup.
- Backends: Linear and Jira, handled by backend adapters.
- Tool targets: Claude Code skills, GitHub Copilot prompts/instructions, and
  opencode commands, generated from one canonical source.
- Shared work artifact stored as a marked comment on the ticket so every tool
  can find and update the same plan, branch, PR, and review state.

[Unreleased]: https://github.com/apunuj/ticket-flow/compare/v0.8.0...HEAD
[0.8.0]: https://github.com/apunuj/ticket-flow/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/apunuj/ticket-flow/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/apunuj/ticket-flow/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/apunuj/ticket-flow/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/apunuj/ticket-flow/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/apunuj/ticket-flow/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/apunuj/ticket-flow/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/apunuj/ticket-flow/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/apunuj/ticket-flow/releases/tag/v0.1.0
