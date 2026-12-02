# Jarvistark architecture

Jarvistark is an extension for coding agents that turns a recorded idea into reviewed claims, implementation tasks and coding-agent prompts. Claude Code, Cursor, Codex and compatible Agent Skills hosts run the workflow in their existing conversations. The accepted decisions choose a host-agent plugin, a guided execution loop and a JSON journal with generated Markdown. The documents in `docs/spec/` preserve the original proposals and background. The implemented contract is described here and in the workflow guides.

## Planning and execution

1. The host agent records the original idea verbatim and proposes source-linked claims. Sources refer to the immutable input or recorded clarification answers.
2. The engine validates schemas and references, then mints claim IDs. Proposed revisions retain the old accepted claim until a person accepts the replacement.
3. A person reviews requirements, design decisions, task definitions and check commands in the host conversation. `review --format json` pins the displayed plan to the current journal head. The host records the selected decision with `record-review` through its permission controls. These events are labeled `host-attested`. Terminal and optional local browser review also supply review identity to the core.
4. Tasks become eligible when their definitions and input claims are accepted, their prerequisites are current and blocking questions are resolved. A selected profile also requires a reviewed scope assessment.
5. The host pulls a task prompt, starts an attempt, implements the work and asks the local runner to execute the reviewed checks. Completion requires passing runner evidence for every check in the current attempt.
6. Changed requirements, linked constraints, task definitions or prerequisite attempts invalidate affected execution context. Repairs retain prior attempts and evidence.

The host agent interprets free text and prepares proposals. Code handles validation, identity allocation, scheduling, context selection, hashing and rendering. Planning quality and the relevance of acceptance tests remain part of human review.

## Packages and boundaries

| Location | Responsibility |
| --- | --- |
| `packages/core` | Schemas, gate, graph traversal, profile assessment, evidence and pure renderers |
| `apps/cli` | Filesystem transactions, terminal review, loopback browser review and command execution |
| `apps/plugin` | Host-agent interview, planning and implementation skills |
| `apps/plugin/agents` | Seven worker definitions for planning, building, verification and specialist analysis |
| `apps/plugin/.claude-plugin` | Claude Code plugin metadata |
| `apps/plugin/hooks` | Claude Code human-permission request for recorded review decisions |
| `profiles` | Versioned JSON scope questions and support boundaries |
| `apps/web` | Browser planning demo and landing page, using the same core gate and document renderer |
| `fixtures` | Executable example journeys and the declined attendance scope |

The core imports port interfaces for external capabilities. Its import-boundary test rejects filesystem, network and model imports. The Node adapters currently live beside the CLI. Extracting an adapter package can follow when a second Node shell needs them. Builds package the engine, skills and profiles into self-contained Claude Code and Codex marketplaces and a portable runtime. Cursor and generic project installs register skills and copy that runtime to `.jarvistark-tools/`.

## Canonical history and derived views

`.jarvistark/ledger/events.ndjson` is the canonical journal in an app workspace. Each transaction ends in a versioned snapshot containing intake, profile selection, reviewed scope, claims, links, tasks and evidence. Events are hash-chained. The file adapter serializes writers, compares the expected head, syncs a temporary file and commits by atomic rename. Normal reads reject missing, empty, incomplete or invalid journals.

Profile definitions are copied into the intake snapshot and hashed by the intake event. Editing the source profile later does not alter an existing project. Scope reviews are separate events. Older workspaces without a profile retain their existing behavior. The accounts-and-database profile asks explicit capability questions. Unanswered or declined capabilities block task approval and execution. The engine evaluates these answers deterministically. The planner and reviewer check that they accurately represent the idea and subsequent scope changes.

`export` prints the portable journal. `export --output DIR` derives five documents under `DIR/docs/plan/` from that journal. Each document records its body hash and source ledger head. `validate` checks generated documents when `docs/plan/` exists in the selected workspace, comparing them with a fresh render. Explicit export refreshes stale views. Validation preserves files and history. Export preflights targets and refuses unmanaged document overwrites. Individual document replacements are atomic. An interrupted multi-file export can leave a mixed set, which validation detects and a repeated export repairs.

Task prompts are generated on demand with `prompt TASK_ID` and can be redirected to a file for an offline handoff. The compiler includes linked approved claims, reviewed execution context, prerequisite outputs and checks within a size budget. Oversized context requires splitting the task.

The pure agent catalog assigns each role a skill, work mode, task scope and output contract. Analysis handoffs for prompt enhancement, architecture and reasoning preserve draft claim states and can be compiled before execution is ready. An optional brief is hashed independently and included verbatim as assignment context. Task analysis reuses the gate's claim traversal. Implementation handoffs for the builder and logic improver still require approved, complete execution context and return completion to the independent verifier. Packets record both prompt completeness and whole-plan execution readiness.

## Trust and verification

Hash chaining detects inconsistent edits. Authenticating a person or detecting a fully rewritten or rolled-back valid journal requires a trusted authority outside that journal, such as reviewed version-control history. Local browser review provides same-origin request protection and a human review interface. Host permissions govern whether an agent may operate that interface or invoke approval capabilities.

Runner evidence records command, output, exit code, executor, time and attempt context. Commands enforce their behavioral expectations through their exit status. Free-text expectations describe what reviewers should require from those commands. Evidence is bound to specification context and task attempts. Source-file fingerprinting and execution isolation remain future work, so checks must be rerun after implementation changes.

The guided loop supports seven host-managed roles and twelve skills, including prompt enhancement, architecture, logic improvement and reasoning specialists. The CLI supplies versioned handoffs, and the coordinator routes focused assignments and runs implementation and independent verification in sequence. Each role defines required artifacts and evidence. The host supplies the model, process lifecycle and context isolation. External model adapters, MCP and additional editor shells remain future consumers. The example journeys verify engine behavior. Measuring whether founders finish working applications requires trials with real users.
