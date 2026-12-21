# JarviStark agents and skills

An **agent** owns an assignment. A **skill** describes how to do the work, what evidence to collect and what to return. The main conversation uses the `jarvistark` entry skill to coordinate seven workers. The host provides the model, tools, permissions and worker sessions.

## Find the right worker

From the extracted portable folder, search the local catalog. These commands work before you initialize a project. Omit `--format text` for JSON.

```sh
node bin/jarvistark.mjs agents --format text
node bin/jarvistark.mjs agents retry --format text
node bin/jarvistark.mjs skills "CSV import" --format text
node bin/jarvistark.mjs skills verification --format text
```

Exact short and full names take priority. Other queries match phrases in the catalog, including the examples. Follow a name below to read the instructions shipped with that role or skill.

## Seven agents

| Agent | Responsibility | Example assignment |
| --- | --- | --- |
| [`jarvistark-planner`](../apps/plugin/agents/jarvistark-planner.md) | Coordinate source-linked requirements, environment findings and executable task proposals for human review. | Convert a freelancer’s requirements into reviewed ownership, time tracking and earnings tasks. |
| [`jarvistark-builder`](../apps/plugin/agents/jarvistark-builder.md) | Implement or repair approved tasks, run development checks and prepare authorized delivery work. | Add persistence to an approved feature while preserving the existing API and user edits. |
| [`jarvistark-verifier`](../apps/plugin/agents/jarvistark-verifier.md) | Independently inspect approved behavior, rerun acceptance checks and report defects before task completion. | Check whether a passing inventory test actually protects saved stock when a withdrawal fails. |
| [`jarvistark-prompt-enhancer`](../apps/plugin/agents/jarvistark-prompt-enhancer.md) | Clarify rough prompts and improve task handoffs while preserving source intent, constraints and approval boundaries. | Turn a request for faster search into a prompt that identifies the workload and asks for a latency target. |
| [`jarvistark-architect`](../apps/plugin/agents/jarvistark-architect.md) | Design system boundaries, data ownership, interfaces and failure recovery from requirements and repository evidence. | Choose how to persist an import checkpoint so a retry cannot duplicate already committed rows. |
| [`jarvistark-logic-improver`](../apps/plugin/agents/jarvistark-logic-improver.md) | Diagnose and improve algorithms, state transitions and business logic within an approved implementation task. | Find the shortest retry sequence that deducts inventory twice and fix the rule. |
| [`jarvistark-reasoner`](../apps/plugin/agents/jarvistark-reasoner.md) | Resolve ambiguous requirements and difficult technical decisions using explicit constraints, evidence and falsifiable checks. | Determine whether stale reads or duplicate writes explain an incorrect order count. |

## Twelve skills

| Skill | Used by | Example | What to expect |
| --- | --- | --- | --- |
| [`jarvistark`](../apps/plugin/skills/jarvistark/SKILL.md) | coordinator | Continue an inventory app after a session ends between development and verification. | Current task, evidence, blockers and next assignment. |
| [`jarvistark-intake`](../apps/plugin/skills/jarvistark-intake/SKILL.md) | planner | Clarify whether volunteers can view all stock or only stock at their own branch. | Reviewable claims with sources, scope exclusions and open questions. |
| [`jarvistark-environment`](../apps/plugin/skills/jarvistark-environment/SKILL.md) | planner, builder, architect | Diagnose why the test suite runs locally but fails on a different Node version in CI. | Target, version evidence, compatibility status and reproducible setup checks. |
| [`jarvistark-architecture`](../apps/plugin/skills/jarvistark-architecture/SKILL.md) | planner, architect | Design a CSV import that can resume after a crash without inserting duplicate rows. | Component map, data contracts, failure scenarios and proposed decisions. |
| [`jarvistark-task-planning`](../apps/plugin/skills/jarvistark-task-planning/SKILL.md) | planner | Plan project ownership before earnings calculations that depend on it. | Task dependencies, check commands, expected results and coverage gaps. |
| [`jarvistark-prompts`](../apps/plugin/skills/jarvistark-prompts/SKILL.md) | planner, prompt-enhancer | Regenerate a repair prompt after a rounding rule changes and invalidates the old task. | Versioned prompt, completeness findings and execution mode. |
| [`jarvistark-prompt-enhancement`](../apps/plugin/skills/jarvistark-prompt-enhancement/SKILL.md) | prompt-enhancer | Rewrite ‘add CSV export’ while retaining local storage and flagging the unspecified date range. | Revised prompt, source map and decisions that still need review. |
| [`jarvistark-reasoning`](../apps/plugin/skills/jarvistark-reasoning/SKILL.md) | reasoner | Determine whether two offline devices can each spend the same remaining balance safely. | Evidence, conditional conclusion, uncertainty and next experiment. |
| [`jarvistark-implementation`](../apps/plugin/skills/jarvistark-implementation/SKILL.md) | builder, logic-improver | Persist seed inventory and prove that balances survive a restart. | Changed files, observed behavior, attempt and development evidence for the verifier. |
| [`jarvistark-logic-improvement`](../apps/plugin/skills/jarvistark-logic-improvement/SKILL.md) | logic-improver | Prevent a reservation retry from reducing the available quantity twice. | Reproduction, invariant, correction and regression or benchmark results. |
| [`jarvistark-verification`](../apps/plugin/skills/jarvistark-verification/SKILL.md) | verifier | Check that an excessive withdrawal fails without changing saved inventory, even after reopening it. | Inspection findings, verification evidence or a concrete repair request. |
| [`jarvistark-delivery`](../apps/plugin/skills/jarvistark-delivery/SKILL.md) | builder | Verify a staging deployment serves the intended version and can be rolled back. | Target, deployed revision, smoke-test results and rollback instructions. |

## Choose a handoff

In an initialized app, run the bundled CLI with `--workspace /path/to/app`. Replace `TSK-001` with the current task ID. A handoff produces instructions for the host to give a worker. Generating one leaves the project history unchanged.

```sh
node bin/jarvistark.mjs --workspace /path/to/app handoff --agent planner
node bin/jarvistark.mjs --workspace /path/to/app handoff --agent planner --skill jarvistark-architecture
node bin/jarvistark.mjs --workspace /path/to/app handoff TSK-001 --agent logic-improver
node bin/jarvistark.mjs --workspace /path/to/app handoff TSK-001 --agent verifier
```

The planner first looks for missing requirements, blocking questions or profile scope decisions. It then checks for prerequisites awaiting confirmation, other planning gaps and finally a plan ready for prompt compilation. To request one of its five skills explicitly, use the full skill name with `--skill`. Use the architect for a separate design review.

Prompt enhancement, reasoning and architecture can examine draft work. A builder or logic improver needs an approved task with complete execution details. Only the builder takes `--mode delivery`, and the user must authorize the target action. Human approvals stay with the reviewer.

## Recover a task safely

Suppose a reservation retry reduced stock twice. The reasoner can distinguish a duplicate write from a display issue. After review, the logic improver reproduces the duplicate write, corrects the update and runs `check`. The verifier inspects the assertion that the same request leaves stock unchanged on its second call. On a restart, read the current verifier handoff's `verification.action` before choosing a command.

| Action | Current evidence | Next step |
| --- | --- | --- |
| `return-to-builder` | A passing development suite is missing or invalid. | Return the failed or missing check. The builder owns repairs and retries. |
| `inspect-and-verify` | Development checks passed together on one source revision. | Inspect the implementation and tests, then use the handoff's `verify` command with its exact `ledgerHead`. |
| `inspect-and-complete` | Verification passed before the session ended. | Reinspect the recorded source and results before `done`. Changes require fresh development checks. |
| `audit` | The task is already complete. | Review existing results. A fresh recorded attempt needs a reviewed revision. |

The runner checks the live source at verification and completion. A stale journal head requires a new handoff and inspection. The planner and analysis specialists receive evidence references and output hashes. Retrieve full logs or earlier attempts with `export`.

See the [installation guide](../apps/plugin/README.md), [coordination protocol](../apps/plugin/skills/jarvistark/references/coordination.md) and [verification design](architecture.md#trust-and-verification).
