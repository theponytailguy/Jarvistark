import {
	type Claim,
	type ClarificationOption,
	IdMinter,
	type JarvistarkGate,
	type Proposal,
} from "@jarvistark/core";

export interface PlannerQuestion {
	id: string;
	text: string;
	options: ClarificationOption[];
	recommendation: string;
}

/**
 * Generate starter clarification questions based on input idea text.
 */
export function generateClarificationQuestions(ideaText: string): PlannerQuestion[] {
	const lower = ideaText.toLowerCase();

	if (lower.includes("voice") || lower.includes("dictation") || lower.includes("wispr")) {
		return [
			{
				id: "Q1",
				text: "Where should speech-to-text processing take place?",
				options: [
					{ text: "Cloud STT API (Google, Deepgram, AssemblyAI)", recommended: true },
					{ text: "Local model (Whisper) on-device", recommended: false },
					{ text: "Pluggable provider architecture", recommended: false },
				],
				recommendation: "Cloud STT API",
			},
			{
				id: "Q2",
				text: "Who provides the API keys and absorbs the usage costs?",
				options: [
					{ text: "Developer provides keys; users are not billed directly", recommended: true },
					{ text: "Users provide their own API keys (Bring-Your-Own-Key)", recommended: false },
				],
				recommendation: "Developer provides and absorbs costs",
			},
			{
				id: "Q3",
				text: "What is the application desktop shape on Linux?",
				options: [
					{ text: "Background daemon + system tray icon", recommended: true },
					{ text: "Full GTK / Qt GUI application window", recommended: false },
					{ text: "CLI-only daemon with hotkey", recommended: false },
				],
				recommendation: "Background daemon + system tray icon",
			},
			{
				id: "Q4",
				text: "How should dictation be toggled by the user?",
				options: [
					{ text: "Global keyboard shortcut (hold to talk, release to stop)", recommended: true },
					{ text: "Click tray icon to toggle recording", recommended: false },
				],
				recommendation: "Global keyboard shortcut",
			},
			{
				id: "Q5",
				text: "What display server is supported first on Linux?",
				options: [
					{ text: "X11 first (xdotool), Wayland support deferred", recommended: true },
					{ text: "Wayland first (ydotool/uinput)", recommended: false },
				],
				recommendation: "X11 first",
			},
		];
	}

	// Generic SaaS / Accounts questions
	return [
		{
			id: "Q1",
			text: "What user authentication methods should be supported?",
			options: [
				{ text: "Email/password and Google OAuth sign-in", recommended: true },
				{ text: "Passwordless email magic links", recommended: false },
			],
			recommendation: "Email/password and Google OAuth",
		},
		{
			id: "Q2",
			text: "What database and persistence layer should be used?",
			options: [
				{ text: "PostgreSQL with typed ORM (Drizzle/Prisma)", recommended: true },
				{ text: "Embedded SQLite for single-file deployment", recommended: false },
			],
			recommendation: "PostgreSQL with typed ORM",
		},
		{
			id: "Q3",
			text: "Are payments or billing subscriptions required in v1?",
			options: [
				{ text: "No payments in v1 — core tracking/CRUD only", recommended: true },
				{ text: "Stripe checkout integration required", recommended: false },
			],
			recommendation: "No payments in v1",
		},
	];
}

/**
 * Generate claim proposal based on answered questions and original idea.
 */
export function synthesizeProposal(
	ideaText: string,
	answers: Record<string, string>,
	id: Proposal["id"],
): Proposal {
	const ops: Proposal["ops"] = [
		{
			op: "add",
			key: "$idea",
			claim: {
				kind: "requirement",
				origin: "user-stated",
				text: ideaText,
				source: { type: "input-span", input: "input/original.md", start: 0, end: ideaText.length },
			},
		},
	];

	let counter = 1;
	for (const [qId, ans] of Object.entries(answers)) {
		const key = `$q_${counter++}`;
		ops.push({
			op: "add",
			key,
			claim: {
				kind: "requirement",
				origin: "user-stated",
				text: ans,
				source: { type: "clarification", sessionId: "SESS-001", questionId: qId },
			},
		});
		ops.push({
			op: "link",
			from: key,
			to: "$idea",
			rel: "implements",
		});
	}

	return {
		id,
		planner: { role: "host-agent", id: "browser-planner" },
		ops,
		createdAt: new Date().toISOString(),
	};
}

export async function synthesizeInterview(
	gate: JarvistarkGate,
	questions: PlannerQuestion[],
): Promise<Claim[]> {
	const intake = gate.getIntake();
	if (!intake) throw new Error("Record an idea before proposing claims.");
	const recorded = intake.clarifications.find((session) => session.id === "SESS-001");
	const answers: Record<string, string> = {};
	for (const question of questions) {
		const answer = recorded?.questions.find((entry) => entry.id === question.id);
		if (!answer?.answer.trim() || answer.text !== question.text)
			throw new Error("Answer every interview question before proposing claims.");
		answers[question.id] = answer.answer;
	}
	if (!questions.length) throw new Error("Complete the interview before proposing claims.");
	const { proposals } = gate.getWorkspace();
	if (
		proposals.some(
			(proposal) =>
				proposal.planner.id === "browser-planner" &&
				proposal.ops.some((operation) => operation.op === "add" && operation.key === "$idea"),
		)
	)
		return gate.getClaims();
	if (gate.getClaims().length)
		throw new Error(
			"Claims already exist. Review or revise the recorded claims to change the plan.",
		);
	const proposalId = IdMinter.fromExisting({ proposals }).mintProposalId();
	const result = await gate.propose(synthesizeProposal(intake.originalText, answers, proposalId));
	if (!result.ok) throw new Error(result.errors.map((error) => error.message).join("; "));
	return gate.getClaims();
}
