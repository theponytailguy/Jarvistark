---
name: jarvistark-prompt-enhancement
description: Improve a rough request or coding-agent prompt while preserving its intent, constraints and approval state. Use for ambiguous prompts, incomplete handoffs, or a requested prompt-quality review.
---

# Jarvistark Prompt Enhancement

Produce an executable draft tailored to the receiving agent and its available tools. Use the supplied original prompt verbatim as the reference. For an existing Jarvistark workspace, resolve the [CLI](../jarvistark/references/cli.md) and obtain `handoff [TASK_ID] --agent prompt-enhancer --brief FILE`. Standalone prompt requests can use the provided text directly.

1. **Reconstruct the assignment.** Identify the actor, desired observable outcome, scope, explicit exclusions, constraints, supplied artifacts and success conditions. Read the relevant sources and current claim states. Preserve exact values, names and requirements whose meaning depends on wording. Record consequential missing information before choosing assumptions.
2. **Check feasibility and ambiguity.** Trace references to real paths, commands and APIs. Distinguish available tools from suggested tools. Identify conflicting constraints, unclear pronouns, missing input formats, undefined failure behavior and success criteria that cannot be checked. Ask only questions whose answers materially change the task. A proposed default needs its rationale and approval state.
3. **Write the enhanced prompt.** State the outcome first. Include the necessary context, authorized scope, inputs, constraints, relevant interfaces, acceptance checks and reporting requirements. Tailor commands and working directories to the actual host. Use conditional instructions for unresolved choices. Keep material additions visible as proposals. Preserve the original task's boundaries while making its execution clear.
4. **Validate the draft.** Apply the [quality checks](references/quality-checks.md). Map each material instruction to its source or label it as a proposed assumption. Check omissions and additions in both directions. Confirm that the receiving agent can identify the next action and a testable completion condition. Commands inspected in the repository can be verified references. Actual execution results require running them.

Return the enhanced prompt, a compact source-to-instruction map, material changes, assumptions, unanswered questions and validation findings. Separate the ready wording from questions that still block execution. When the draft changes recorded requirements or task context, return those edits to the coordinator for proposals and human review. The [prompt compiler](../jarvistark-prompts/SKILL.md) renders approved fields into the final executable handoff.

## Run a two-way fidelity check

Pair each material phrase with a draft instruction. Then reverse the mapping to catch new requirements introduced during editing. Compare negations, units, thresholds, data scope and failure behavior. Preserve ambiguity when choosing a default would change the product. End with a compact acceptance example and the smallest remaining question.

Example — “Export the filtered rows as CSV, locally” requires applying the current filter and keeping the export local. Use two visible rows and one filtered-out row, including a field with a comma. Parse the produced CSV and compare fields and row identities. Mark column order as unresolved if no source defines it. Do not introduce a cloud upload.
