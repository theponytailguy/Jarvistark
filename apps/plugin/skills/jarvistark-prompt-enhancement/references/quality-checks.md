# Prompt quality checks

## Preserve the assignment

Check every explicit requirement, exclusion, budget, compatibility rule and named deliverable against the enhanced draft. Keep factual inputs and user wording available so a reviewer can compare the meaning. Identify whether each edit clarifies wording, resolves a confirmed ambiguity or introduces a new proposal.

An instruction that changes authentication, persistence, payments, deployment, data access or a promised interface needs a source or an explicit proposed status. The same applies to smaller additions when they change what the user asked to receive. Recommendations belong in review until accepted.

Do not introduce blanket approval gates for ordinary implementation choices, such as every new dependency, unless the source request or receiving environment requires them. Leave routine choices within the existing authorization. Questions should resolve consequential behavior or constraints rather than ask the user to choose details the coding agent can reasonably determine.

## Make execution possible

- State the outcome in observable terms and identify the intended actor or coding agent.
- Specify relevant input and output formats, workspace paths and existing interfaces.
- Include commands only with their known status and working directory. Name a missing prerequisite when it blocks those commands.
- Give acceptance behavior and failure cases. A successful build alone establishes the behavior that build command checks.
- Explain how the agent should handle a specification conflict or missing decision.
- Carry the current task revision and fingerprint when compiling an existing plan.

Use the repository's established conventions when they meet the requirement. An improved prompt should give the receiving agent enough discretion to implement within the approved boundaries.

## Review ambiguity and testability

For each unresolved item, describe the decision and its impact. Prefer a focused question with meaningful choices when the user can resolve it. A conditional recommendation can keep useful work moving when its assumption is explicit.

Test the wording with a concrete sample input and expected result. Consider one relevant failure or counterexample. Check that a literal implementation would satisfy the original request. Check that a receiving agent could accidentally meet the stated test while violating the intended behavior, and improve that test description if needed.

## Return contract

Return the ready draft, source mapping, proposed assumptions, blocking questions and validation status. Explain material changes briefly. Mark unverified commands and environment-dependent claims accurately. The coordinator can turn accepted improvements into the canonical proposal and task formats.
