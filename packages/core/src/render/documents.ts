import type { Claim } from "../claims/schema.js";
import type { JarvistarkGate } from "../gate.js";
import { contentHash } from "../ledger/hasher.js";

export interface PlanDocument {
	path: string;
	content: string;
}

function quoted(text: string): string {
	return text
		.split("\n")
		.map((line) => `> ${line}`)
		.join("\n");
}

function code(text: string): string {
	const longest = Math.max(2, ...(text.match(/`+/g) ?? []).map((run) => run.length));
	const fence = "`".repeat(longest + 1);
	return `${fence}\n${text}\n${fence}`;
}

function claimRecord(claim: Claim): string {
	const lines = [
		`### ${claim.id} · ${claim.kind} · ${claim.state}`,
		"",
		quoted(claim.text),
		"",
		`- Origin — ${claim.origin}`,
		`- Approval event — ${claim.approval ?? "awaiting approval"}`,
	];
	if (claim.source) lines.push(`- Source — ${JSON.stringify(claim.source)}`);
	if (claim.supersedes) lines.push(`- Replaces — ${claim.supersedes}`);
	if (claim.supersededBy) lines.push(`- Replaced by — ${claim.supersededBy}`);
	if (claim.kind === "question") lines.push(`- Blocking — ${claim.blocking ? "yes" : "no"}`);
	if (claim.risk)
		lines.push(`- Risk — ${claim.risk.level} ${claim.risk.category}`, "", quoted(claim.risk.note));
	return lines.join("\n");
}

function claimSection(title: string, claims: Claim[]): string {
	return [
		`## ${title}`,
		"",
		claims.length ? claims.map(claimRecord).join("\n\n") : "None recorded.",
	].join("\n");
}

/** Pure projections of the current journal. Headers bind every document to the
 * exact ledger head as well as its body, so rehashed stale documents still fail
 * comparison with a fresh render. No wall-clock timestamp enters the output. */
export function renderPlanDocuments(gate: JarvistarkGate): PlanDocument[] {
	const intake = gate.getIntake();
	const claims = gate.getClaims();
	const tasks = gate.getTasks();
	const events = gate.getEvents();
	const plan = gate.getPlan();
	const ledgerHead = gate.ledgerHead;
	const lastEvent = events.at(-1);
	const brief = [
		"# Project brief",
		"",
		"## Original input",
		"",
		intake ? quoted(intake.originalText) : "No original input recorded.",
		"",
		`- Input hash — ${intake?.hash ?? "none"}`,
		`- Recorded — ${intake?.recordedAt ?? "none"}`,
		`- Latest event — ${lastEvent?.id ?? "none"}`,
		`- Plan ready for handoff — ${plan.complete ? "yes" : "no"}`,
		...(intake?.profile
			? [
					`- Profile — ${intake.profile.id} ${intake.profile.version}`,
					`- Scope reviewed by — ${intake.scope?.by ?? "awaiting review"}`,
					"",
					"## Profile scope",
					"",
					...intake.profile.scopeQuestions.map(
						(question) =>
							`- ${question.text} — ${intake.scope?.answers[question.id] === undefined ? "unanswered" : intake.scope.answers[question.id] ? "required" : "excluded"}`,
					),
					...intake.profile.rules.map((rule) => `- ${rule}`),
				]
			: []),
		"",
		"## Readiness findings",
		"",
		plan.findings.length
			? plan.findings.map((finding) => `- ${finding.code} — ${finding.message}`).join("\n")
			: "No structural readiness findings.",
		"",
		"## Recorded clarifications",
		"",
		...(intake?.clarifications.flatMap((session) =>
			session.questions.map((question) =>
				[
					`### ${session.id} / ${question.id}`,
					"",
					quoted(question.text),
					"",
					quoted(question.answer),
					"",
				].join("\n"),
			),
		) ?? []),
	].join("\n");
	const taskRecords = tasks.map((task) => {
		const lines = [
			`## ${task.id} · ${task.title}`,
			"",
			`- State — ${task.state}`,
			`- Revision — ${task.revision}`,
			`- Approved by — ${task.approval?.by ?? "awaiting approval"}`,
			`- Approval hash — ${task.approval?.hash ?? "none"}`,
			`- Claim inputs — ${task.needs.join(", ")}`,
			`- Prerequisite tasks — ${task.dependsOn.join(", ") || "none"}`,
			"",
			"### Acceptance checks",
			"",
		];
		for (const check of task.checks) {
			lines.push(`#### ${check.id}`, "", code(check.command), "", quoted(check.expect), "");
		}
		lines.push(
			"### Reviewed execution context",
			"",
			task.execution
				? code(JSON.stringify(task.execution, null, 2))
				: "Awaiting execution context.",
			"",
			"### Evidence history",
			"",
		);
		if (!task.attempts.length) lines.push("No attempts recorded.", "");
		for (const attempt of task.attempts) {
			lines.push(
				`#### Attempt ${attempt.id}`,
				"",
				`- Context hash — ${attempt.contextHash}`,
				`- Started — ${attempt.startedAt}`,
				`- Completed — ${attempt.completedAt ?? "pending"}`,
				"",
			);
			if (!attempt.evidence.length) lines.push("No check evidence recorded.", "");
			for (const evidence of attempt.evidence) {
				lines.push(
					`- ${evidence.checkId} — ${evidence.exitCode === 0 ? "passed" : "failed"}, ${evidence.attestation}, exit ${evidence.exitCode}`,
					`  - Executor — ${evidence.executedBy}`,
					...(evidence.phase
						? [
								`  - Phase — ${evidence.phase}`,
								`  - Source — ${evidence.sourceHash}`,
								`  - Run head — ${evidence.runHead}`,
							]
						: []),
					`  - Recorded — ${evidence.at}`,
					`  - Output hash — ${contentHash(evidence.output)}`,
				);
			}
			lines.push("");
		}
		return lines.join("\n");
	});
	const bodies = [
		["brief.md", brief],
		[
			"requirements.md",
			[
				"# Requirements and constraints",
				"",
				claimSection(
					"Requirements",
					claims.filter((claim) => claim.kind === "requirement"),
				),
				"",
				claimSection(
					"Constraints",
					claims.filter((claim) => claim.kind === "constraint"),
				),
			].join("\n"),
		],
		[
			"architecture.md",
			[
				"# Architecture",
				"",
				claimSection(
					"Accepted design decisions",
					claims.filter((claim) => claim.kind === "decision" && claim.state === "accepted"),
				),
				"",
				claimSection(
					"Other design records",
					claims.filter((claim) => claim.kind === "decision" && claim.state !== "accepted"),
				),
			].join("\n"),
		],
		[
			"tasks.md",
			[
				"# Implementation tasks",
				"",
				taskRecords.length ? taskRecords.join("\n") : "No tasks recorded.",
			].join("\n"),
		],
		[
			"assumptions.md",
			[
				"# Assumptions and questions",
				"",
				claimSection(
					"Assumptions",
					claims.filter((claim) => claim.kind === "assumption"),
				),
				"",
				claimSection(
					"Questions",
					claims.filter((claim) => claim.kind === "question"),
				),
			].join("\n"),
		],
	];
	return bodies.map(([name, rawBody]) => {
		const body = `${rawBody.trimEnd()}\n`;
		return {
			path: `docs/plan/${name}`,
			content: `<!-- content-hash: ${contentHash(body)} -->\n<!-- ledger-head: ${ledgerHead} -->\n<!-- generated-by: jarvistark -->\n${body}`,
		};
	});
}
