/** Runtime catalog shared by the CLI and role-specific handoffs. */
export const skills = {
	jarvistark: {
		purpose: "Coordinate a new build or resume a project.",
		useCase: "Continue an inventory app after a session ends between development and verification.",
		method:
			"Compare the ledger head, revision, attempt and last recorded phase. Route unresolved decisions to review and finished development to inspection.",
		output: "Current task, evidence, blockers and next assignment.",
	},
	"jarvistark-intake": {
		purpose: "Turn an idea or revision into source-linked claims.",
		useCase: "Clarify whether volunteers can view all stock or only stock at their own branch.",
		method:
			"Map each actor, operation and constraint to an exact input span or recorded answer. Keep inferred rules and unanswered decisions separate.",
		output: "Reviewable claims with sources, scope exclusions and open questions.",
	},
	"jarvistark-environment": {
		purpose: "Check runtimes, libraries and services for the selected target.",
		useCase:
			"Diagnose why the test suite runs locally but fails on a different Node version in CI.",
		method:
			"Compare project pins, lockfiles and CI settings with executable paths and observed versions for the same target.",
		output: "Target, version evidence, compatibility status and reproducible setup checks.",
	},
	"jarvistark-architecture": {
		purpose: "Design boundaries, interfaces and recovery paths.",
		useCase: "Design a CSV import that can resume after a crash without inserting duplicate rows.",
		method:
			"Trace one write through validation, authorization, commit, acknowledgement and retry. Identify state ownership and the atomic boundary.",
		output: "Component map, data contracts, failure scenarios and proposed decisions.",
	},
	"jarvistark-task-planning": {
		purpose: "Split approved requirements into testable tasks.",
		useCase: "Plan project ownership before earnings calculations that depend on it.",
		method:
			"Trace each requirement to a deliverable and an assertion. Justify prerequisites by naming the output consumed by the next task.",
		output: "Task dependencies, check commands, expected results and coverage gaps.",
	},
	"jarvistark-prompts": {
		purpose: "Compile a reviewed plan into a task or project prompt.",
		useCase:
			"Regenerate a repair prompt after a rounding rule changes and invalidates the old task.",
		method:
			"Compare claim state, task revision, context fingerprint and attempt. Carry the approved commands and report missing execution context.",
		output: "Versioned prompt, completeness findings and execution mode.",
	},
	"jarvistark-prompt-enhancement": {
		purpose: "Make ambiguous requests precise while preserving intent.",
		useCase:
			"Rewrite ‘add CSV export’ while retaining local storage and flagging the unspecified date range.",
		method:
			"Check original-to-draft and draft-to-original coverage. Label every added assumption and preserve exclusions, units and quantifiers.",
		output: "Revised prompt, source map and decisions that still need review.",
	},
	"jarvistark-reasoning": {
		purpose: "Test competing explanations or conflicting requirements.",
		useCase:
			"Determine whether two offline devices can each spend the same remaining balance safely.",
		method:
			"Give a counterexample or a test whose predicted results differ between alternatives. Explain what observation would change the recommendation.",
		output: "Evidence, conditional conclusion, uncertainty and next experiment.",
	},
	"jarvistark-implementation": {
		purpose: "Build, resume or repair one approved task.",
		useCase: "Persist seed inventory and prove that balances survive a restart.",
		method:
			"Trace a caller through the modified path. Compare baseline and revised behavior, including rejected operations. Run the approved development suite.",
		output: "Changed files, observed behavior, attempt and development evidence for the verifier.",
	},
	"jarvistark-logic-improvement": {
		purpose: "Correct a business rule or measured algorithmic bottleneck.",
		useCase: "Prevent a reservation retry from reducing the available quantity twice.",
		method:
			"Minimize the failing sequence. Compare every state transition with an independent reference rule and rerun the same workload after the correction.",
		output: "Reproduction, invariant, correction and regression or benchmark results.",
	},
	"jarvistark-verification": {
		purpose: "Inspect a task and verify the approved behavior against current evidence.",
		useCase:
			"Check that an excessive withdrawal fails without changing saved inventory, even after reopening it.",
		method:
			"Map claims to assertions and inspect a negative case. Follow the recorded verification step for the current attempt. Report missing or stale evidence.",
		output: "Inspection findings, verification evidence or a concrete repair request.",
	},
	"jarvistark-delivery": {
		purpose: "Prepare and check a requested preview or deployment.",
		useCase: "Verify a staging deployment serves the intended version and can be rolled back.",
		method:
			"Match the approved target to the artifact, check a user journey and document the rollback trigger and recovery procedure.",
		output: "Target, deployed revision, smoke-test results and rollback instructions.",
	},
};
export type SkillName = keyof typeof skills;
