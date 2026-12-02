# Jarvistark

Jarvistark is an extension for coding agents. Install it in Claude Code, Cursor, Codex or a compatible Agent Skills host, then describe your app idea in that agent's conversation. Jarvistark guides the interview, keeps a reviewed specification, breaks the work into tasks and records the checks run during implementation.

The host agent provides the model and coding tools. Jarvistark provides portable skills and a local deterministic engine. Project history lives in `.jarvistark/ledger/events.ndjson` so work can resume across sessions and supported hosts.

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

Open or reload that project in Cursor and invoke `/jarvistark`, or ask the agent to use Jarvistark. The installer adds `.cursor/skills/jarvistark*`, `.cursor/rules/jarvistark.mdc` and `.jarvistark-tools/`. Identical installs can be repeated. Conflicting local integration files require resolution before installation.

## Codex and other coding agents

```sh
codex plugin marketplace add "/absolute/path/to/Jarvistark/dist/jarvistark-codex"
codex plugin add jarvistark@jarvistark-local
```

Use `$jarvistark:jarvistark` in a new Codex session. For hosts that discover project `.agents/skills`, install the portable skills with the same runtime and `install generic`.

```sh
node "/absolute/path/to/Jarvistark/dist/jarvistark/bin/jarvistark.mjs" --workspace "/absolute/path/to/app" install generic
```

Host discovery and approval controls vary. The [installation guide](apps/plugin/README.md) describes the files and review contract.

## The workflow inside your agent

1. Describe the idea and answer the interview questions in the conversation.
2. Review proposed requirements and scope. The engine preserves your original input and records accepted claims.
3. Review architecture and implementation tasks, including their acceptance commands.
4. Ask the agent to build. It pulls the next eligible task, implements it and records actual check evidence.
5. Resume, repair or revise the plan through the same skills and journal.

Native chat review uses `review --format json` to pin the displayed content to its ledger head. After the person's explicit decision, the host runs `record-review decision.json` through its permission controls. These decisions are labeled `host-attested`. The engine verifies the head and proposal state. The host enforces human authorization. Interactive terminal and optional local browser review are also supported.

Workflow skills cover intake, environment inspection, architecture, task planning, prompts and implementation. See [the guided workflow](docs/guided-workflow.md), [executable plans](docs/executable-plans.md) and [architecture](docs/architecture.md).

## Development checks

```sh
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test:ci
```

The default build packages the agent integrations. The browser prototype is an optional development fixture built with `corepack pnpm build:demo`. The [freelancer tracker](fixtures/freelancer-tracker) and [seed library](fixtures/community-seed-library) exercise the reviewed build loop. The [attendance fixture](fixtures/college-attendance) exercises the accounts-and-database scope boundary.
