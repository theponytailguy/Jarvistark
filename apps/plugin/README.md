# Install Jarvistark in your coding agent

Jarvistark runs inside the agent's conversation with the host's model and tools. The bundled engine manages reviewed claims, tasks and check evidence locally. Each distribution includes its runtime dependencies, seven skills and versioned profiles. Node.js 22 or later must be available to the agent's shell.

## Claude Code

Build from source with `corepack pnpm build`, then register the marketplace and install the plugin.

```sh
claude plugin marketplace add "/absolute/path/to/Jarvistark/dist/jarvistark-claude"
claude plugin install jarvistark@jarvistark-local
```

Start a new session in the app workspace and use `/jarvistark:jarvistark`. Local development can use `claude --plugin-dir "/absolute/path/to/Jarvistark/dist/jarvistark"`.

The Claude plugin ships a `PreToolUse` hook that requests permission for `record-review`. Hook failures block on Claude Code 2.1.295 or later. Keep this approval command outside automatic allow rules and review the exact decision shown in the conversation.

## Cursor

Run the portable engine's project installer.

```sh
node "/absolute/path/to/Jarvistark/dist/jarvistark/bin/jarvistark.mjs" --workspace "/absolute/path/to/app" install cursor
```

This adds `.cursor/skills/jarvistark*`, `.cursor/rules/jarvistark.mdc` and the bundled engine under `.jarvistark-tools/`. Reload the project and use `/jarvistark`, or ask Cursor to use the Jarvistark workflow. Resolve runtime and app paths before passing work between skills. The installer preserves unrelated files and accepts identical retries. It rejects divergent integration files and symlink targets.

## Codex

```sh
codex plugin marketplace add "/absolute/path/to/Jarvistark/dist/jarvistark-codex"
codex plugin add jarvistark@jarvistark-local
```

Open a new session in the app and select Jarvistark in the skill picker, or use `$jarvistark:jarvistark` in plain text.

## Other Agent Skills hosts

Use the portable runtime with `install generic` to register the skills under `.agents/skills` and copy the engine into `.jarvistark-tools`. Consult the host's skill discovery documentation. All seven skills use the same engine protocol and app journal.

## Native review and execution

The entry skill interviews you in the agent conversation and prepares requirements, architecture and tasks for review. It reads an exact `review --format json` snapshot, shows the relevant items and acceptance commands, and asks you to decide. A decision payload names the reviewed ledger head, your identity, action and selected IDs or scope answers.

After your explicit approval, the host invokes `record-review decision.json` through its permission controls. The engine rejects stale decisions and labels accepted events `host-attested`. This is a host report of your decision. Authentication and user-interaction enforcement belong to that host. Keep the decision command outside blanket shell auto-approval. Use interactive terminal review where a host cannot enforce this boundary. Optional local `review` and `review --build` open a human-operated browser surface.

When you request implementation, the host pulls `next`, starts the approved task, implements it, runs `check` and records `done` once the required evidence passes. Failed checks remain in history for repair. Requirement changes create proposals and require a fresh review.

The standalone Vite prototype supports development and demonstrations. The installed integrations operate directly through the host's chat and local CLI.
