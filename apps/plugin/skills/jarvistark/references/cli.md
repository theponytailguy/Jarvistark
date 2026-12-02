# Run Jarvistark in the coding agent

Use Node 22 or later. Resolve the CLI before starting the workflow and pass its verified absolute invocation to the other Jarvistark skills.

## Resolve the runtime

Use the invocation supplied by the caller when available. Otherwise locate the runtime for this installation.

- A project installation for Cursor or another coding agent keeps the runtime at `<app-workspace>/.jarvistark-tools/bin/jarvistark.mjs` and its profiles at `<app-workspace>/.jarvistark-tools/profiles/`.
- An installed Claude Code or Codex plugin keeps `bin/jarvistark.mjs` and `profiles/` under its plugin root. For a skill at `<plugin-root>/skills/<skill-name>/SKILL.md`, that root is two directories above the skill directory. A host-provided `CLAUDE_PLUGIN_ROOT` or `CODEX_PLUGIN_ROOT` can identify the same root.
- For source development, use a `jarvistark` executable on PATH or a supplied built CLI such as `node "/absolute/path/to/Jarvistark/apps/cli/dist/main.js"`. Source profiles live in the Jarvistark checkout's `profiles/` directory.

Verify the selected executable with `--help`. Keep the runtime root with the verified invocation so intake can locate its profile JSON. Quote paths for the current shell. Use the app's absolute path on every workspace command.

```sh
node "/absolute/path/to/runtime/bin/jarvistark.mjs" --workspace "/absolute/path/to/app" status
```

Replace `jarvistark` in skill examples with that verified invocation. The CLI and journal operate in the selected app workspace. The skills run through the coding agent's existing model, file tools and command runner.

## Human review

Present the proposed claims or tasks directly in the conversation. Include their minted IDs, exact text or task outcome, changes from accepted scope, source passages, dependencies and acceptance commands. Ask the person to approve, reject or revise the displayed items. Material edits require a fresh proposal and review.

Run `review --format json` to obtain the exact review snapshot and its `reviewedHead`. Show the relevant claim or task records in chat and obtain the person's explicit selection and decision. Use their stated reviewer name. Write that decision to a scratch JSON file and run `record-review /absolute/path/to/decision.json` through the host's human permission flow.

```json
{
  "reviewedHead": "sha256:the-head-returned-by-review",
  "by": "Reviewer name",
  "action": "approve-tasks",
  "ids": ["TSK-001"]
}
```

Actions are `approve-claims`, `approve-tasks`, `reject-claims` and `scope`. Claim and task decisions use `ids`. Rejection also needs `reason`. A scope decision uses `answers` with JSON booleans keyed by the saved profile's question IDs. Copy the snapshot's exact head into `reviewedHead`. A stale head or changed selection requires a new review. The journal labels this path host-attested.

Keep `record-review` subject to explicit human approval in the host. Never add it to an auto-allow list or record a decision the person has not made. The agent must never pipe terminal confirmation text, operate a human review form or manufacture a reviewer identity to approve its own proposal.

As a terminal alternative, the person can run `approve ID... --by NAME`, `reject CLAIM_ID... --by NAME --reason TEXT` or `scope ANSWERS_FILE --by NAME` and confirm the exact content in their terminal. Keep the same executable and `--workspace`.

Read `status` after review to confirm the recorded decisions. Continue from accepted claims and task definitions. User feedback in chat can guide proposal changes before the decision is recorded. When implementation is requested and work is approved, use `next` and `start` in the current agent session.

If `docs/plan/` already exists in the app, run `export --output .` from that app's root after journal changes and before `validate`. Explicit export refreshes those generated views.

## Optional browser review

Use `review` when the person wants the local browser review for a requirements, scope, architecture or task checkpoint. `review --build` also offers a reviewed task to the waiting host. The CLI opens a private local address and waits. Keep that process alive and poll the same command session for its result. If the host requires permission for loopback or opening the browser, follow its permission flow. The person operates the review surface.

- A return action yields `action: reviewed`. Reload `status` and continue the requested workflow from the saved decisions.
- A build action yields `action: build`, the workspace, `dispatchId` and a compiled `prompt`. Run `begin-build DISPATCH_ID` once before editing. The successful result contains the reviewed prompt and attempt ID. Continue through [implementation and verification](../../jarvistark-implementation/SKILL.md). If another consumer already claimed it or the workspace changed, inspect `status` before proceeding.
- If the browser closes before returning a result, stop the waiting command and reopen review. Saved decisions survive. An unclaimed build request can be recovered by reopening `review --build`; an existing attempt appears in `status`.

The terminal and browser paths share the same journal and approval rules. Use the human review path supported by the current host.
