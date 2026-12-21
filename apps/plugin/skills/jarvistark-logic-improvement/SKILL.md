---
name: jarvistark-logic-improvement
description: Diagnose and improve algorithms, business rules and state transitions with reproducible evidence and invariant checks. Use for an approved logic correction, behavior-preserving refactor, or measured performance problem.
---

# Jarvistark Logic Improvement

Use the [verified CLI](../jarvistark/references/cli.md) and the approved task's `handoff TASK_ID --agent logic-improver`. Analysis-only requests can return findings from the supplied code. Source changes use the approved implementation scope and [execution workflow](../jarvistark-implementation/references/execution.md).

1. **Establish the contract.** Read the affected entry points, callers, tests and accepted claims. Identify the supported input domain, output representation, mutation and error behavior. Write down the invariants that the operation must preserve. Apply the relevant [logic analysis guide](references/analysis-guide.md).
2. **Obtain baseline evidence.** Reproduce the reported defect with a concrete input, or measure the claimed bottleneck under representative conditions. Inspect the path that produces it. Describe the actual and expected result. When execution is unavailable, identify the static evidence and the check still required.
3. **Choose and apply a correction.** Explain the cause and the smallest justified change. Preserve caller contracts, including old stored data, error types and partial-failure behavior where applicable. Distinguish a behavior fix from a behavior-preserving refactor. A changed product rule, architecture or acceptance command returns to proposal and human review before implementation.
4. **Check the invariants.** Use regression assertions that fail on the original defect. Cover relevant boundaries, repeated calls, invalid input, state restoration and concurrent or failed operations. Check invariants across operation sequences when the bug involves state. Measure performance changes with the same workload and state the observed scope. Run the approved commands through `check TASK_ID` after the final source edits.
5. **Return for independent verification.** Stop writing and report task revision, fingerprint, attempt ID, baseline evidence, root cause, changed files, behavior changes, actual test results and remaining risks. The verifier inspects the correction and reruns acceptance checks before completion. A failing recorded check needs a fresh attempt for repair.

Choose reasoning techniques that fit the defect. Avoid substituting shorter code for verified behavior. Keep optimizations tied to an observed requirement or bottleneck. The coordinator owns human decisions and further delegation.

## Minimize and replay the failing sequence

Reduce the trace until removing another event makes the defect disappear. Use an independent model, a small exhaustive input set or a trusted reference result as the comparison. Reproduce the old failure before reporting a fix. For performance claims, use the same workload, data size and runtime, report the sample count and variation, and compare correctness too.

Example — With five available units, reserve two under request R. Retry R with the same input. One successful reservation must leave three units, one receipt and one recorded mutation. A different quantity for R must follow the reviewed conflict policy. Check both balance and receipt after restart if persistence is in scope.
