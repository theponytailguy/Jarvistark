---
name: jarvistark-intake
description: Interview the user about an app idea, propose source-linked Jarvistark requirements for human review, and hand the approved scope to architecture. Use for a new intake, a requirements review, or a change to recorded requirements.
---

Establish what the user wants before choosing how to build it. Record their own words and keep proposed requirements separate from approved scope. Use the CLI invocation from the handoff or [the bundled CLI](../jarvistark/references/cli.md). Use the [intake CLI reference](references/cli.md) for payloads, source citations, and review commands.

When assigned as a worker, return review material to the coordinator. Only the coordinator handles the human decision steps below.

1. **Open the app workspace.** Use an explicit `--workspace` and run `status` to resume a recorded intake, interview, or pending review. If there is no intake, capture the user's original idea verbatim in a scratch file and record it with `init` once. If they have not described the idea, ask for it. Preserve the original as given. A later clarification or change belongs in the journal as a new answer or proposal.

   For a new accounts-and-database project, pass the resolved runtime's `profiles/accounts-database/profile.json` with `--profile` to `init`. Read the saved profile's scope questions and collect the person's answers in chat. Record the scope decision through the [human review procedure](../jarvistark/references/cli.md#human-review). Unanswered or declined capabilities block implementation. Resume existing workspaces with their saved profile and answers. Record a corrected scope review when boundaries change.
2. **Ask what changes the scope.** Read the idea and recorded answers before asking a short batch of focused questions. Resolve who uses the app, who can view or change data, the main workflow, consequential failure cases, and first-release boundaries when unclear. Ask in terms of the user's experience. Record each actual question and answer with `clarify` before citing it. If the user corrects an answer, record the correction under a new question ID. If the idea needs capabilities beyond the initial accounts-and-database scope, such as multiple user roles, payments, notifications, external integrations, or real-time collaboration, agree on what the first version will cover before proposing a narrowed plan.
3. **Propose source-linked claims.** Write one reviewable requirement or constraint per claim. A user-stated claim must cite an exact passage of the original intake or a recorded answer that supports it. Check the meaning of the source as well as the reference. Put inferences, recommendations, and observed facts in separate claims with their correct origins. Leave undecided choices visible as questions. Mark a question blocking only when its answer is needed to proceed. Submit the batch through `propose` and use the actual minted IDs in review.
4. **Run the requirements review.** Show who can do what, key constraints, exclusions, and any unresolved questions. For each claim show its ID, origin, and the cited passage or answer when available. Prepare revisions when requested, with the source of the change and the ID it replaces. Use the [human review procedure](../jarvistark/references/cli.md#human-review) to record the person's selected claims and decision from the conversation. Read the ledger to confirm the outcome.
5. **Hand off approved scope.** After review, reload `status`, refresh existing generated plan documents and run `validate`. Pass the app workspace, current accepted requirements and constraints, and relevant accepted assumptions or decisions to the [architecture skill](../jarvistark-architecture/SKILL.md). List pending or deferred items separately. If an unresolved question or a missing approval affects the requested design, report it and leave that part pending. An intake-only request ends with this handoff.

Keep the CLI ledger authoritative. Keep scratch payloads out of the canonical ledger and generated plan directories.

## Check the boundary of each claim

For each rule, identify the actor, permitted action, resource, precondition and observable result. Test the wording with a minimal pair of examples where only the decisive fact changes. Cite the matching UTF-16 input span or clarification ID. If a product choice has no source, surface it as a question or a labeled proposal. A planning worker returns the review items to the coordinator.

Example — “Only the owner can edit hours” implies owner A can edit project A and user B cannot edit project A. It says nothing about B viewing hours. Keep read access open if it affects the design. On revision, list the old claim, proposed replacement and tasks that may need new approval.
