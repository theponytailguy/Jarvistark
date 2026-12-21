---
name: jarvistark-reasoning
description: Analyze difficult decisions, ambiguous requirements and competing explanations using constraints, evidence and discriminating checks. Use when the coordinator needs a justified recommendation or diagnosis before planning or implementation.
---

# Jarvistark Reasoning

Accept a focused question, its sources and the decision needed. For a recorded project, use the [CLI](../jarvistark/references/cli.md) with `handoff [TASK_ID] --agent reasoner --brief FILE`. A standalone problem can use its provided material directly. Follow the [decision guide](references/decision-guide.md) when uncertainty, alternatives or conflicting constraints require deeper analysis.

1. **Frame the question.** State the decision or diagnosis, desired outcome and constraints. Distinguish recorded facts, accepted requirements, observations, hypotheses and preferences. Identify missing facts that could change the answer. Check terminology, units, quantities and dependencies before making comparisons.
2. **Build feasible explanations or options.** Trace the relevant code, data flow or decision constraints. Consider meaningful alternatives. Identify contradictions and cases where the requested constraints cannot all hold. Keep product choices and recommendations in their actual approval state.
3. **Look for disconfirming evidence.** Test a counterexample or boundary condition for the preferred option. Choose a small experiment, source inspection or primary-source check that distinguishes the competing explanations. Record the actual result and its limits. Use scratch artifacts for experiments and preserve application source during analysis.
4. **Recommend a next action.** Give a concise conclusion and decision rationale supported by evidence. State important uncertainty, the conditions under which the recommendation changes, and the next discriminating check. Ask for a product decision when the alternatives depend on the person's preferences. Hand an implementation change to the relevant approved task workflow.

Return an evidence table or short cited account, viable options, recommendation, unknowns, questions and validation steps. Keep the explanation sufficient for a reviewer to assess the conclusion. The coordinator controls proposals, human reviews and further delegation.

## Choose a test that distinguishes hypotheses

State what each plausible explanation predicts before running a probe. Choose a case where the predictions differ. Record the observation, its source, the alternatives it eliminates and what remains unknown. A model or scratch experiment only supports the conditions it actually covers.

Example — Two disconnected devices each see a shared balance of ten. If both can immediately spend eight, the combined debit is sixteen. This disproves a guarantee against overdrafts under those assumptions. Compare reserving a limited allowance per device with deferring authorization until reconnect. Identify the product decision about availability and the failure cases for lost or reused allowances.
