# Install Jarvistark in your coding agent

Jarvistark runs inside the agent's conversation with the host's model and tools. The bundled engine manages reviewed claims, tasks and check evidence locally. Each distribution includes its runtime dependencies, seven agent role definitions, twelve skills and versioned profiles. Node.js 22 or later must be available to the agent's shell.

## Install from an archive

Use the [versioned downloads](https://github.com/theponytailguy/Jarvistark/tree/main/releases). Extract the archive for your host, including hidden directories. Keep the extracted folder in a stable location. The Codex and Claude Code marketplaces are named `jarvistark-codex` and `jarvistark-claude`. The portable package for Cursor and other hosts extracts to `jarvistark`. Use that folder in place of the corresponding `dist` path below. Source builds are optional.

## Claude Code

From a source checkout, build with `corepack pnpm build`. For either installation method, register the marketplace and install the plugin.

```sh
claude plugin marketplace add "/absolute/path/to/Jarvistark/dist/jarvistark-claude"
claude plugin install jarvistark@jarvistark-local
```

Start a new session in the app workspace and use `/jarvistark:jarvistark`. Local development can use `claude --plugin-dir "/absolute/path/to/Jarvistark/dist/jarvistark"`.

The Claude plugin registers its seven roles from `agents/`, including specialists for prompt enhancement, architecture, logic improvement and reasoning. The main conversation coordinates their assignments. It also ships a `PreToolUse` hook that requests permission for `record-review`. Hook failures block on Claude Code 2.1.295 or later. Keep this approval command outside automatic allow rules and review the exact decision shown in the conversation.

## Cursor

Run the portable engine's project installer.

```sh
node "/absolute/path/to/Jarvistark/dist/jarvistark/bin/jarvistark.mjs" --workspace "/absolute/path/to/app" install cursor
```

This adds `.cursor/skills/jarvistark*`, `.cursor/agents/jarvistark-*.md`, `.cursor/rules/jarvistark.mdc` and the bundled engine under `.jarvistark-tools/`. Reload the project and use `/jarvistark`, or ask Cursor to use the Jarvistark workflow. Resolve runtime and app paths before passing work between skills. The installer preserves unrelated files and accepts identical retries. It rejects divergent integration files and symlink targets.

## Codex

```sh
codex plugin marketplace add "/absolute/path/to/Jarvistark/dist/jarvistark-codex"
codex plugin add jarvistark@jarvistark-local
```

Open a new session in the app and select Jarvistark in the skill picker, or use `$jarvistark:jarvistark` in plain text.

The plugin bundles role prompts for delegation through the host's worker tool. To register native project agents, run the portable engine with `--workspace APP_DIR install codex`. The installer writes `.codex/agents/jarvistark-*.toml`, project skills under `.agents/skills/` and the self-contained runtime. Agent model settings inherit from the host.

## Other Agent Skills hosts

Use the portable runtime with `install generic` to register the skills under `.agents/skills` and copy the engine and portable role prompts into `.jarvistark-tools`. Consult the host's skill discovery documentation. All twelve skills use the same engine protocol and app journal.

## Native review and execution

The entry skill interviews you in the agent conversation and prepares requirements, architecture and tasks for review. It reads an exact `review --format json` snapshot, shows the relevant items and acceptance commands, and asks you to decide. A decision payload names the reviewed ledger head, your identity, action and selected IDs or scope answers.

After your explicit approval, the host invokes `record-review decision.json` through its permission controls. The engine rejects stale decisions and labels accepted events `host-attested`. This is a host report of your decision. Authentication and user-interaction enforcement belong to that host. Keep the decision command outside blanket shell auto-approval. Use interactive terminal review where a host cannot enforce this boundary. Optional local `review` and `review --build` open a human-operated browser surface.

When you request implementation, the coordinator pulls `next` and compiles `handoff TASK_ID --agent builder`. The builder implements the approved task and runs development checks. After it returns, a fresh verifier receives `handoff TASK_ID --agent verifier`, inspects behavior, runs `verify TASK_ID --head HEAD` with the exact `ledgerHead` of the inspected packet and records `done` after acceptance. Failures return to the builder for repair. Requirement changes create proposals and require a fresh review. Approved preview or launch work uses the delivery skill.

Use `agents --format text` and `skills --format text` for the [complete catalog with use cases](https://github.com/theponytailguy/Jarvistark/blob/main/docs/agents-and-skills.md). Try `skills verification` for one skill in JSON. `handoff --agent planner` selects a planning skill from current project findings. To request a specific planning stage, add `--skill jarvistark-architecture` or another listed planner skill. `handoff TASK_ID --agent builder --mode delivery` prepares an authorized delivery assignment. Packets contain current revision, fingerprint, ledger head and attempt information. The host launches and resumes workers. [Coordination protocol](skills/jarvistark/references/coordination.md)

Prompt enhancement, architecture and reasoning use `handoff [TASK_ID] --agent prompt-enhancer|architect|reasoner --brief FILE`. Select one role per command. Analysis accepts draft context and returns reviewable recommendations. It reports `executionReady` independently of analysis-prompt completeness. Logic improvement uses `handoff TASK_ID --agent logic-improver` for approved implementation and returns to the verifier. Each specialist skill also supports standalone analysis of supplied material.

For a direct CLI workflow, run `check TASK_ID`, inspect the current source and tests, then run `verify TASK_ID --head HEAD` and `done TASK_ID`. Copy HEAD from the inspected `status` or verifier handoff. A source change requires fresh development checks and verification. A failed run needs a repair and a new attempt. Review the actual code that commands invoke. The runner uses direct arguments and a temporary home, but commands still have the operating system permissions of your account. Use a sandbox for untrusted projects. Separate worker identity and permissions depend on the host.

The standalone Vite prototype supports development and demonstrations. The installed integrations operate directly through the host's chat and local CLI.
