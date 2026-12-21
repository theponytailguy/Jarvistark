import type { WorkTask } from "../workspace.js";
import type { TaskState } from "./schema.js";

/** The renderer and the execution gate must agree on what constitutes one
 * complete, current suite. Only the runner can check the live filesystem. */
export function inspectSuite(task: WorkTask, phase: "development" | "verification") {
	if (!task.checks.length) throw new Error("Missing approved checks");
	const evidence = task.attempts.at(-1)?.evidence.slice(-task.checks.length) ?? [];
	const first = evidence[0];
	for (const [index, check] of task.checks.entries()) {
		const result = evidence[index];
		if (
			!result ||
			result.checkId !== check.id ||
			result.command !== check.command ||
			result.exitCode !== 0 ||
			result.attestation !== "runner-verified" ||
			!result.runHead ||
			result.runHead !== first.runHead ||
			!result.sourceHash ||
			result.sourceHash !== first.sourceHash ||
			result.phase !== phase
		)
			return { passed: false as const, checkId: check.id };
	}
	if (!first?.sourceHash || !first.runHead) throw new Error("Missing approved checks");
	return { passed: true as const, sourceHash: first.sourceHash, runHead: first.runHead };
}

export function verificationStep(task: WorkTask, state: TaskState) {
	if (state === "done") return { action: "audit" as const };
	if (state === "in-progress") {
		const verified = inspectSuite(task, "verification");
		if (verified.passed)
			return {
				action: "inspect-and-complete" as const,
				evidencePhase: "verification" as const,
				runHead: verified.runHead,
				sourceHash: verified.sourceHash,
			};
		const development = inspectSuite(task, "development");
		if (development.passed)
			return {
				action: "inspect-and-verify" as const,
				evidencePhase: "development" as const,
				runHead: development.runHead,
				sourceHash: development.sourceHash,
			};
		return { action: "return-to-builder" as const, checkId: development.checkId };
	}
	return { action: "return-to-builder" as const };
}
