# Jarvistark

Jarvistark is an extension for coding agents. Install it in Claude Code, Cursor, Codex or a compatible Agent Skills host, then describe your app idea in that agent's conversation. Jarvistark guides the interview, keeps a reviewed specification, breaks the work into tasks and records the checks run during implementation.

The host agent provides the model and coding tools. Jarvistark provides portable skills and a local deterministic engine. Project history lives in `.jarvistark/ledger/events.ndjson` so work can resume across sessions and supported hosts.

## Download v0.5.0

Choose one package and extract it with hidden directories intact. Node.js 22 or newer is required.

| Host | Download | Extracted directory |
| --- | --- | --- |
| Codex | [Codex marketplace](https://github.com/theponytailguy/Jarvistark/raw/refs/heads/main/releases/jarvistark-codex-0.5.0.tar.gz) | `jarvistark-codex` |
| Claude Code | [Claude Code marketplace](https://github.com/theponytailguy/Jarvistark/raw/refs/heads/main/releases/jarvistark-claude-0.5.0.tar.gz) | `jarvistark-claude` |
| Cursor and compatible hosts | [Portable runtime](https://github.com/theponytailguy/Jarvistark/raw/refs/heads/main/releases/jarvistark-portable-0.5.0.tar.gz) | `jarvistark` |

Keep the extracted directory in a stable location. Use its absolute path in place of the corresponding `dist` folder in the [installation guide](apps/plugin/README.md). See the [checksums](releases/SHA256SUMS-0.5.0.txt) and [upgrade notes](releases/v0.5.0.md).

The builder runs `check TASK_ID`. After inspection the verifier runs `verify TASK_ID --head HEAD` using the inspected packet’s `ledgerHead`, followed by `done TASK_ID`. Both runs must pass against the same workspace files. The host provides separate workers where supported. Review commands and scripts before approval. They run with your operating system permissions.

## Agents and skills

The main conversation coordinates [seven agents and twelve skills](docs/agents-and-skills.md). The guide maps each role and skill to a practical use case and its expected output. Search before project setup with `agents retry --format text` or `skills verification --format text`.

| Agent | Responsibilities |
| --- | --- |
| `jarvistark-planner` | Requirements, environment, architecture, tasks and prompt preparation |
| `jarvistark-builder` | Approved implementation, repair, setup and requested delivery |
| `jarvistark-verifier` | Independent inspection, acceptance checks and verified completion |
| `jarvistark-prompt-enhancer` | Clarify prompts, preserve intent and define verifiable outcomes |
| `jarvistark-architect` | Design boundaries, data contracts, interfaces and recovery |
| `jarvistark-logic-improver` | Reproduce and correct approved algorithm and business-rule defects |
| `jarvistark-reasoner` | Evaluate evidence, conflicting constraints and competing explanations |

The entry skill routes work through eleven workflow skills covering intake, environment, architecture, task planning, prompt compilation, prompt enhancement, logic improvement, reasoning, implementation, verification and delivery. Specialists return concrete artifacts, evidence and unresolved decisions. Source-writing workers return before the verifier inspects and reruns checks. Task attempts and runner evidence remain in the same journal. See the [coordination protocol](apps/plugin/skills/jarvistark/references/coordination.md).

The [specialist evaluation record](docs/specialist-evaluation.md) describes tested behavior, reusable cases and current limits. Agent capability depends on the host's model and available tools.

## Build the integrations

Requires Node.js 22 or later and the pinned pnpm version.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm build
```

The build creates three self-contained distributions.

| Distribution | Use |
| --- | --- |
| `dist/jarvistark-claude` | Claude Code plugin marketplace |
| `dist/jarvistark-codex` | Codex plugin marketplace |
| `dist/jarvistark` | Portable runtime and project installer |

## Claude Code

Register the built marketplace and install the plugin.

```sh
claude plugin marketplace add "/absolute/path/to/Jarvistark/dist/jarvistark-claude"
claude plugin install jarvistark@jarvistark-local
```

Start a session in your app repository and invoke the entry skill.

```text
/jarvistark:jarvistark Help me build a community seed library.
```

For local development, `claude --plugin-dir "/absolute/path/to/Jarvistark/dist/jarvistark"` loads the portable bundle directly. The plugin includes a permission hook that asks before recording a host-attested review decision. Its hook configuration requires Claude Code 2.1.295 or later.

## Cursor

Install project skills, the rule and a self-contained runtime into the app repository.

```sh
node "/absolute/path/to/Jarvistark/dist/jarvistark/bin/jarvistark.mjs" --workspace "/absolute/path/to/app" install cursor
```

Open or reload that project in Cursor and invoke `/jarvistark`, or ask the agent to use Jarvistark. The installer adds `.cursor/skills/jarvistark*`, `.cursor/agents/jarvistark-*.md`, `.cursor/rules/jarvistark.mdc` and `.jarvistark-tools/`. Identical installs can be repeated. Conflicting local integration files require resolution before installation.

## Codex and other coding agents

```sh
codex plugin marketplace add "/absolute/path/to/Jarvistark/dist/jarvistark-codex"
codex plugin add jarvistark@jarvistark-local
```

Use `$jarvistark:jarvistark` in a new Codex session. The plugin contains portable role prompts for host delegation. To register project-scoped Codex agents and skills, use `install codex` with the portable engine. It writes `.codex/agents/*.toml` and `.agents/skills/`. For other hosts that discover project `.agents/skills`, use `install generic`.

```sh
node "/absolute/path/to/Jarvistark/dist/jarvistark/bin/jarvistark.mjs" --workspace "/absolute/path/to/app" install generic
```

Host discovery and approval controls vary. The [installation guide](apps/plugin/README.md) describes the files and review contract.

## The workflow inside your agent

1. Describe the idea and answer the interview questions in the conversation.
2. Review proposed requirements and scope. The engine preserves your original input and records accepted claims.
3. Review architecture and implementation tasks, including their acceptance commands.
4. Ask the coordinator to build. It sends the next eligible task to a builder, then a fresh verifier inspects behavior and records acceptance evidence and completion.
5. Resume, repair or revise the plan through the same skills and journal.

Native chat review uses `review --format json` to pin the displayed content to its ledger head. After the person's explicit decision, the host runs `record-review decision.json` through its permission controls. These decisions are labeled `host-attested`. The engine verifies the head and proposal state. The host enforces human authorization. Interactive terminal and optional local browser review are also supported.

Use `agents` and `skills` to inspect the catalog and `handoff TASK_ID --agent builder` or `--agent verifier` for a versioned worker packet. Planning handoffs use `handoff --agent planner`. The host provides worker lifecycle and permission controls. Hosts without worker support can run the skills sequentially and report the verification context used. See [the guided workflow](docs/guided-workflow.md), [executable plans](docs/executable-plans.md) and [architecture](docs/architecture.md).

For focused analysis, use `handoff [TASK_ID] --agent prompt-enhancer`, `--agent architect` or `--agent reasoner`, with `--brief FILE` for the assignment. These specialists can inspect draft or blocked plans and preserve proposal states. Their packets report whole-plan readiness separately as `executionReady`. Use `handoff TASK_ID --agent logic-improver` for an approved code correction, followed by independent verification. Skills can also analyze supplied prompts, designs or code without initializing a project.

## Development checks

```sh
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test:ci
corepack pnpm release:check
```

On Linux with GNU tar, `release:check` compares a fresh build with the current versioned archives, checks the catalogs and runs clean installs. To prepare a new version, bump both plugin manifests and run `corepack pnpm release:pack`. Keep previously released versions intact.

The default build packages the agent integrations. The browser prototype is an optional development fixture built with `corepack pnpm build:demo`. The [freelancer tracker](fixtures/freelancer-tracker) and [seed library](fixtures/community-seed-library) exercise the reviewed build loop. The [attendance fixture](fixtures/college-attendance) exercises the accounts-and-database scope boundary.
