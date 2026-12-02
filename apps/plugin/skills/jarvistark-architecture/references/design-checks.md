# Architecture design checks

## Requirements and observed constraints

Map required user journeys to owned operations and data. Separate accepted requirements from proposed preferences and environmental observations. Read the existing entry points and deployment shape before adding a component. Quantify important workload assumptions when they affect the architecture. Explain how a different workload or requirement would change the choice.

## Boundaries and contracts

For an important operation, identify the caller, trusted identity, input validation, authorization, state owner, side effects, returned result and failure behavior. Define the relevant interface's request and response shape, error cases and compatibility expectations. A later worker should be able to implement or test that interface without inventing a missing business rule.

Choose boundaries around ownership and change responsibilities. Reuse existing modules and deployment infrastructure when they meet the requirement. Introduce a service or dependency when its benefit and operational cost are justified by the actual constraints.

## Data and failure behavior

Name the invariants and the component that enforces each one. Identify the transaction boundary and the point at which success may be reported. Consider interruption before and after commit, duplicate requests, stale reads, partial failure and conflicting updates when the workflow permits them. Define the recovery or reconciliation behavior.

For persistence, explain versioning, migration and corrupt-data behavior. For background work, identify delivery and retry semantics. For protected operations, explain ownership, authentication and authorization separately. Avoid promising an atomic or exactly-once effect across boundaries without describing its enforcing mechanism and limits.

## Operational fit

Consider target-specific setup, secrets, observability, backup and recovery where required by the user or the data's role. Ground performance and availability choices in workload and failure assumptions. A local prototype and a multi-host deployment may have different viable designs. Keep that distinction explicit in the proposal's target and acceptance checks.

## Decision and implementation handoff

For each consequential choice, return the driving claim IDs, recommended design, meaningful alternatives, rationale, constraints, risks and a validation step. Provide the concrete module, interface and data rules that the task planner needs. Include a compact diagram when it clarifies ownership or flow. Propose the reviewable decisions using the [canonical review format](review.md).
