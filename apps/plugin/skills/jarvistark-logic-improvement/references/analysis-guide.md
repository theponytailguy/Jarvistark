# Logic analysis guide

Use the sections relevant to the operation. Establish actual inputs and contracts before proposing a rewrite.

## Data and arithmetic

Identify types, units, ranges, ordering and precision. Check missing values, empty collections, duplicates and overflow boundaries supported by the runtime. For money or inventory, follow the agreed representation and rounding rule. Verify conservation relationships such as recorded balances matching the relevant operation history. Do not infer a new rounding or accounting policy from a failing example.

## State transitions

List the states an operation can observe and the transitions it may commit. Identify validation that must occur before mutation and the state preserved after failure. Check repeated calls, retries after interruption, idempotency keys, stale reads and partial writes when relevant.

Use short operation sequences to test state invariants. For example, a failed withdrawal should preserve the previous balance and history if that is the approved transaction contract. Restart persistence should preserve the committed result.

## Algorithms and performance

Explain correctness for the supported domain and identify the dominant time and space costs. Measure a representative baseline before claiming a performance gain. Keep workload, warm-up, input distribution and runtime comparable. Consider the maintenance cost of a more complex algorithm and the conditions under which it helps.

An asymptotic improvement can be justified analytically. Measured latency claims require measurements. A synthetic workload supports the conditions it actually exercised.

## Counterexamples and regressions

Find a compact input or sequence that demonstrates the cause. Verify that the new assertion fails on the original behavior and passes after correction. Add distinct cases where they protect a consequential boundary, representation or failure path. Property or metamorphic checks can be useful when many inputs share an invariant.

Preserve acceptance behavior when repairing implementation. If a requirement itself is inconsistent, return the contradiction and proposed resolution for review.

## Return contract

Return the supported domain and invariants, baseline reproduction or measurement, cause, chosen correction, changed files, verification results and residual uncertainty. Label static reasoning, local execution and target execution according to the evidence obtained.
