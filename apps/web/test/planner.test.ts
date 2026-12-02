import { InMemoryStorage, JarvistarkGate } from "@jarvistark/core";
import { expect, it } from "vitest";
import { generateClarificationQuestions, synthesizeInterview } from "../src/services/planner.js";

const idea = "Keep a private list of books I lend to friends.";

async function interview() {
	const gate = await JarvistarkGate.create(new InMemoryStorage());
	await gate.recordIntake(idea);
	const questions = generateClarificationQuestions(idea);
	const answer = (index: number, text: string) =>
		gate.recordClarification("SESS-001", {
			id: questions[index].id,
			text: questions[index].text,
			answer: text,
			answeredAt: new Date().toISOString(),
		});
	return { gate, questions, answer };
}

it("requires every interview answer before proposing any claims", async () => {
	const { gate, questions, answer } = await interview();
	await answer(0, "Email sign-in");
	const head = gate.ledgerHead;
	await expect(synthesizeInterview(gate, questions)).rejects.toThrow(
		"Answer every interview question",
	);
	expect(gate.ledgerHead).toBe(head);
	expect(gate.getClaims()).toEqual([]);
});

it("records only sourced claims and reuses the initial synthesis on retry", async () => {
	const { gate, questions, answer } = await interview();
	for (let index = 0; index < questions.length; index++)
		await answer(index, `Recorded answer ${index + 1}`);
	const claims = await synthesizeInterview(gate, questions);
	expect(claims).toHaveLength(questions.length + 1);
	expect(claims.every((claim) => claim.state === "proposed" && claim.source)).toBe(true);
	expect(claims[0].text).toBe(idea);
	expect(gate.getTasks()).toEqual([]);
	const head = gate.ledgerHead;
	expect(await synthesizeInterview(gate, questions)).toEqual(claims);
	expect(gate.ledgerHead).toBe(head);
	expect(gate.getWorkspace().proposals).toHaveLength(1);
});

it("preserves an existing externally planned workspace", async () => {
	const { gate, questions, answer } = await interview();
	for (let index = 0; index < questions.length; index++)
		await answer(index, `Recorded answer ${index + 1}`);
	await gate.propose({
		id: "PRP-010",
		planner: { role: "host-agent", id: "external-planner" },
		createdAt: new Date().toISOString(),
		ops: [
			{
				op: "add",
				key: "$existing",
				claim: { kind: "assumption", origin: "inferred", text: "Existing planned scope" },
			},
		],
	});
	const head = gate.ledgerHead;
	await expect(synthesizeInterview(gate, questions)).rejects.toThrow("Claims already exist");
	expect(gate.ledgerHead).toBe(head);
	expect(gate.getClaims()).toHaveLength(1);
});
