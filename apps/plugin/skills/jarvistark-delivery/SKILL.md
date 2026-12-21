---
name: jarvistark-delivery
description: Prepare and verify a Jarvistark app's approved preview or deployment target. Use when the user requests a runnable preview, launch or deployment and delivery scope is recorded in the plan.
---

# Jarvistark Delivery

Use the builder role for delivery and the verifier role for target checks. Resolve the [CLI](../jarvistark/references/cli.md), the selected app workspace and the current [coordination protocol](../jarvistark/references/coordination.md).

1. **Confirm the delivery contract.** Read approved tasks, target environment, runtime prerequisites, migration steps, rollback expectations and target-specific acceptance commands. Obtain `handoff TASK_ID --agent builder --mode delivery`. If delivery lacks a reviewed task, return a draft through [task planning](../jarvistark-task-planning/SKILL.md). Follow existing authorization for the requested target and obtain any additional permission required immediately before the external action.
2. **Prepare the target.** Verify configuration names, service connections and required credentials through the host's tools. Keep secrets out of prompts, reports and the ledger. Apply the task's authorized setup and deployment actions using the appropriate host integration. Use the existing implementation rather than introducing a second deployment architecture.
3. **Verify the delivered behavior.** Run approved checks against the actual target and record them through `check TASK_ID`. Include health, access and the task's user journey checks. An approved command must fail when those checks fail. Report a missing target-check contract for review. Stop target changes before handing the current attempt to the independent verifier.
4. **Return an operational handoff.** Give the coordinator the target, preview or deployment address, task revision, context fingerprint, attempt ID, changed configuration names, real check results and startup or redeployment instructions. Identify a running preview process and its lifetime. The verifier records task completion after target behavior passes.

When the host lacks deployment tools, credentials or a required runtime capability, return the concrete prerequisite and completed preparation. A local build result supports the checks it actually ran. Target acceptance requires evidence from that target.

## Check the actual target

Identify the approved environment, artifact version or digest, configuration names, migration compatibility and previous known-good revision. Keep credentials and secret-bearing URLs out of the journal. Check a meaningful operation at the intended endpoint and verify the version it serves. Require a separate, repeatable check for verification. Keep deployment commands out of acceptance checks because they run twice.

Example — A preview responds successfully but serves the previous revision. Compare its version marker with the built artifact and exercise a disposable create/read flow if authorized. Report the mismatch, rollback trigger and recovery path. Confirm whether data changes are reversible before recommending rollback. Perform only actions authorized for that target.
