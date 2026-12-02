import { HostDecision, type JarvistarkGate } from "@jarvistark/core";

export function prepareReview(gate: JarvistarkGate) {
	return {
		schemaVersion: 1,
		reviewedHead: gate.ledgerHead,
		intake: gate.getIntake(),
		claims: gate.getClaims(),
		tasks: gate.getTasks(),
		plan: gate.getPlan(),
	};
}

export async function recordHostDecision(gate: JarvistarkGate, raw: unknown) {
	const decision = HostDecision.parse(raw);
	gate.requireHead(decision.reviewedHead);
	const method = "host-attested";
	switch (decision.action) {
		case "approve-claims":
			await gate.approve(decision.ids, decision.by, undefined, method);
			break;
		case "approve-tasks":
			await gate.approveTasks(decision.ids, decision.by, undefined, method);
			break;
		case "reject-claims":
			await gate.reject(decision.ids, decision.by, decision.reason, undefined, method);
			break;
		case "scope":
			await gate.recordScope(decision.answers, decision.by, undefined, method);
			break;
	}
	return {
		action: decision.action,
		reviewMethod: method,
		ledgerHead: gate.ledgerHead,
		findings: gate.getProfileFindings(),
	};
}
