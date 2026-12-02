import type { ValidationFinding } from "../validate/schema.js";
import type { Profile, ScopeAnswers } from "./schema.js";

/** Evaluate explicit scope answers. Free text needs the planner's interpretation
 * and the person's review before it can become an answer to these questions. */
export function assessProfile(profile: Profile, answers: ScopeAnswers = {}): ValidationFinding[] {
	const findings: ValidationFinding[] = [];
	for (const question of profile.scopeQuestions) {
		if (!Object.hasOwn(answers, question.id)) {
			findings.push({
				code: "PROFILE_SCOPE_UNANSWERED",
				severity: "error",
				path: question.id,
				message: `Review scope for ${profile.id}: ${question.text}`,
			});
		} else if (answers[question.id] && !question.supported) {
			findings.push({
				code: "PROFILE_SCOPE_DECLINED",
				severity: "error",
				path: question.id,
				message: `${profile.id} ${profile.version} declines ${question.id}. Review a narrower scope or initialize a separate workspace with a suitable profile.`,
			});
		}
	}
	for (const id of Object.keys(answers)) {
		if (!profile.scopeQuestions.some((question) => question.id === id))
			findings.push({
				code: "PROFILE_SCOPE_UNKNOWN",
				severity: "error",
				path: id,
				message: `Unknown scope question ${id} for ${profile.id}.`,
			});
	}
	return findings;
}
