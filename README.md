[![JarviStark — Plan the build. Verify the code. Spec-driven development for Codex, Claude Code and Cursor.](apps/web/public/preview.jpg)](https://theponytailguy.github.io/Jarvistark/)

# JarviStark · Spec-driven development for Codex, Claude Code and Cursor

[![CI](https://github.com/theponytailguy/Jarvistark/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/theponytailguy/Jarvistark/actions/workflows/ci.yml)
[![GitHub release](https://img.shields.io/github/v/release/theponytailguy/Jarvistark?color=b694f2)](https://github.com/theponytailguy/Jarvistark/releases/latest)
[![Node.js 22 or later](https://img.shields.io/badge/Node.js-22%2B-c6f195)](#install-jarvistark)
[![Apache License 2.0](https://img.shields.io/badge/license-Apache%202.0-b694f2)](LICENSE)

**[Try the browser demo](https://theponytailguy.github.io/Jarvistark/demo/)** · **[Install JarviStark](#install-jarvistark)** · [Explore 7 agents and 12 skills](https://theponytailguy.github.io/Jarvistark/agents/) · [Read the docs](docs/guided-workflow.md)

JarviStark helps you **review a coding agent’s plan before it edits files and check what passed afterward**. Start with a feature request, agree on acceptance tests, then follow each change from task to test result. The local project journal lets you resume work in a new session.

Use the **Codex plugin**, **Claude Code plugin** or **Cursor project integration** with your existing coding assistant. Your host supplies the model and tools.

| I want to… | Start here |
| --- | --- |
| See a plan without installing a plugin | [Open the browser planner](https://theponytailguy.github.io/Jarvistark/demo/) and try a sample project. |
| Add JarviStark to my coding tool | Follow the [Codex](#codex), [Claude Code](#claude-code) or [Cursor](#cursor) setup instructions. |
| Check whether an AI-generated fix actually works | [Inspect a failing case](https://theponytailguy.github.io/Jarvistark/guides/verify-ai-code/) and compare it with the [test assertions](fixtures/community-seed-library/inventory.test.mjs). |

## Try it with one request

> Build a seed library for volunteers. Keep inventory after a restart. Never let a withdrawal take the stock below zero. Show me the plan before editing files.

| What happens | What you can inspect |
| --- | --- |
| The planner clarifies the rules. | Who can change stock? What happens when a request exceeds the balance? |
| You review the task. | Persist inventory and attach a test for a rejected withdrawal. |
| The builder implements the change. | The files changed, the exact check command and the result of that attempt. |
| The verifier examines the test. | Start with two packets, request three, then reopen the store. The balance must still be two. |

A test that only checks for an exception can miss a corrupted save. [Walk through the verification example](https://theponytailguy.github.io/Jarvistark/guides/verify-ai-code/) or [inspect the actual test](fixtures/community-seed-library/inventory.test.mjs).

The [browser demo](https://theponytailguy.github.io/Jarvistark/demo/) lets you explore planning with local rules and sample projects. No account or plugin is required. Use the installed integration for AI-assisted coding and real command execution.

## Install JarviStark

Use **Node.js 22 or newer**. Choose one [v0.5.0 release](https://github.com/theponytailguy/Jarvistark/releases/tag/v0.5.0) package and extract it with hidden files intact. Run the commands below from the folder containing the extracted directory.

| Coding tool | Download | Setup guide |
| --- | --- | --- |
| Codex | [Codex plugin marketplace](https://github.com/theponytailguy/Jarvistark/releases/download/v0.5.0/jarvistark-codex-0.5.0.tar.gz) | [Install in Codex](https://theponytailguy.github.io/Jarvistark/install/codex/) |
| Claude Code | [Claude Code plugin marketplace](https://github.com/theponytailguy/Jarvistark/releases/download/v0.5.0/jarvistark-claude-0.5.0.tar.gz) | [Install in Claude Code](https://theponytailguy.github.io/Jarvistark/install/claude-code/) |
| Cursor and compatible hosts | [Portable runtime](https://github.com/theponytailguy/Jarvistark/releases/download/v0.5.0/jarvistark-portable-0.5.0.tar.gz) | [Install in Cursor](https://theponytailguy.github.io/Jarvistark/install/cursor/) |

[SHA-256 checksums](releases/SHA256SUMS-0.5.0.txt) · [Upgrade notes](releases/v0.5.0.md) · [Other Agent Skills hosts](apps/plugin/README.md)

### Codex

```sh
codex plugin marketplace add ./jarvistark-codex
codex plugin add jarvistark@jarvistark-local
```

Open your app in a new Codex session. Choose JarviStark in the skill picker or paste this into chat.

```text
$jarvistark:jarvistark Plan a seed library and show me the acceptance tests before coding.
```

### Claude Code

```sh
claude plugin marketplace add ./jarvistark-claude
claude plugin install jarvistark@jarvistark-local
```

Start a new session in your app and use `/jarvistark:jarvistark`. Use Claude Code 2.1.295 or newer for the review permission hook. Keep `record-review` outside automatic allow rules.

### Cursor

Replace the example path with your app directory.

```sh
node ./jarvistark/bin/jarvistark.mjs --workspace "/path/to/your/app" install cursor
```

Reload the project and use `/jarvistark` or ask Cursor to use JarviStark. This installs the project skills, agent definitions, a Cursor rule and a local runtime under `.jarvistark-tools/`.

<details>
<summary>Native Codex roles, compatible hosts and upgrades</summary>

The portable installer also supports `install codex` for native project roles under `.codex/agents/` and skills under `.agents/skills/`. Choose `install generic` for compatible Agent Skills hosts. The installer accepts identical retries and refuses to overwrite divergent files. Keep the extracted marketplace in a stable directory. Preserve your app’s `.jarvistark` journal and any local integration edits when upgrading.

[Full installation guide](apps/plugin/README.md)

</details>

## Agents and skills

Your main conversation coordinates the work. An agent owns an assignment. A skill describes the procedure, checks and expected result.

| Agent | When to use it |
| --- | --- |
| [Planner](apps/plugin/agents/jarvistark-planner.md) | Turn an idea into requirements, dependencies and testable tasks. |
| [Builder](apps/plugin/agents/jarvistark-builder.md) | Implement, resume or repair an approved task. |
| [Verifier](apps/plugin/agents/jarvistark-verifier.md) | Inspect the code and assertions, rerun checks and report gaps. |
| [Prompt enhancer](apps/plugin/agents/jarvistark-prompt-enhancer.md) | Clarify ambiguous instructions while preserving constraints and exclusions. |
| [Architect](apps/plugin/agents/jarvistark-architect.md) | Design interfaces, data ownership and recovery after failures. |
| [Logic improver](apps/plugin/agents/jarvistark-logic-improver.md) | Reproduce and correct a business rule, retry bug or measured bottleneck. |
| [Reasoner](apps/plugin/agents/jarvistark-reasoner.md) | Test competing explanations before choosing a fix. |

[Search the catalog](https://theponytailguy.github.io/Jarvistark/agents/) or read [all twelve skills with examples](docs/agents-and-skills.md). From the extracted portable folder, try these commands before initializing a project.

```sh
node bin/jarvistark.mjs agents retry --format text
node bin/jarvistark.mjs skills verification --format text
```

## How verification works

1. Review the requirements, design, tasks and commands in your coding host, terminal or local browser.
2. The builder runs `check TASK_ID`. JarviStark records the commands, output and source digest.
3. After inspecting the implementation and tests, the verifier runs `verify TASK_ID --head HEAD` using the exact `ledgerHead` from the inspected handoff.
4. The runner requires passing checks against the same files before `done TASK_ID`. If source files change, run fresh checks. Failed work returns for repair.

Review commands and scripts before approval. They run with your operating system permissions. Tests cover the behaviors they assert. Independent worker sessions depend on your host. [Verification design and limits](docs/architecture.md#trust-and-verification) · [Specialist evaluations](docs/specialist-evaluation.md)

## Frequently asked questions

**What does spec-driven development look like in a real project?** Start with the [seed library request](fixtures/community-seed-library/idea.txt). Compare its [requirements](fixtures/community-seed-library/claims.json) with the [implementation task](fixtures/community-seed-library/inventory.task.json) and the [tests](fixtures/community-seed-library/inventory.test.mjs). The important detail is what happens to saved inventory after a rejected withdrawal.

**Can I resume a project in another session?** Yes. Keep `.jarvistark/ledger/events.ndjson` with the app and ask the agent to reload status. Regenerate saved handoffs before resuming. Change approved requirements through proposals.

**Where does my data go?** JarviStark stores its journal locally. Your coding host controls model access and what it sends to its provider. The public demo saves sample work in browser storage. Use sample data there.

**Is JarviStark free?** The project is open source under the [Apache 2.0 license](LICENSE). Your coding host’s subscription or API charges can still apply.

## Build and contribute

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test:ci
```

The build produces `dist/jarvistark-codex`, `dist/jarvistark-claude` and `dist/jarvistark`. On Linux with GNU tar, `corepack pnpm release:check` compares fresh builds with the versioned packages and tests clean installations. For the website and demo, see the [GitHub Pages build instructions](apps/web/README.md).

- [Guided CLI workflow](docs/guided-workflow.md) · [Executable plans](docs/executable-plans.md) · [Agent coordination](apps/plugin/skills/jarvistark/references/coordination.md)
- [Freelancer tracker](fixtures/freelancer-tracker) · [Community seed library](fixtures/community-seed-library) · [College attendance](fixtures/college-attendance)
- [Report a reproducible issue](https://github.com/theponytailguy/Jarvistark/issues/new) with your host, JarviStark version, steps and expected result. Remove secrets and private project data first.
