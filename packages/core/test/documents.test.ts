import { describe, expect, it } from "vitest";
import { InMemoryStorage, JarvistarkGate, contentHash, renderPlanDocuments } from "../src/index.js";

describe("deterministic plan documents", () => {
	it("preserves reviewed scope, design, checks and evidence across restarts", async () => {
		const storage = new InMemoryStorage();
		const gate = await JarvistarkGate.create(storage, {
			sourceHash: async () => "source-v1",
			run: async () => ({
				exitCode: 0,
				output: "ownership tests passed",
				executedBy: "fixture-runner",
			}),
		});
		await gate.recordIntake("Track projects.\nKeep records private.");
		expect(
			(
				await gate.propose({
					id: "PRP-001",
					planner: { role: "host-agent" },
					createdAt: "2026-10-12T09:00:00.000Z",
					ops: [
						{
							op: "add",
							key: "$requirement",
							claim: { kind: "requirement", origin: "inferred", text: "Track projects" },
						},
						{
							op: "add",
							key: "$constraint",
							claim: {
								kind: "constraint",
								origin: "inferred",
								text: "Only owners may read project records",
							},
						},
						{
							op: "add",
							key: "$design",
							claim: { kind: "decision", origin: "recommended", text: "Store records in SQLite" },
						},
						{
							op: "add",
							key: "$assumption",
							claim: { kind: "assumption", origin: "inferred", text: "One owner per project" },
						},
						{
							op: "add",
							key: "$question",
							claim: {
								kind: "question",
								origin: "inferred",
								text: "Should archived projects expire?",
								blocking: false,
							},
						},
					],
				})
			).ok,
		).toBe(true);
		await gate.approve(["CLM-001", "CLM-002", "CLM-003", "CLM-004"], "fixture-reviewer");
		const task = await gate.proposeTask({
			title: "Project records",
			needs: ["CLM-001", "CLM-002", "CLM-003"],
			checks: [
				{ command: "node --test ownership.test.mjs", expect: "Reject access by another owner" },
			],
		});
		await gate.approveTask(task.id, "fixture-reviewer");
		await gate.startTask(task.id);
		await gate.runChecks(task.id);
		await gate.verifyChecks(task.id, gate.ledgerHead);
		await gate.done(task.id);
		const documents = renderPlanDocuments(gate);
		expect(documents).toEqual(renderPlanDocuments(await JarvistarkGate.create(storage)));
		expect(documents.map((document) => document.path)).toEqual([
			"docs/plan/brief.md",
			"docs/plan/requirements.md",
			"docs/plan/architecture.md",
			"docs/plan/tasks.md",
			"docs/plan/assumptions.md",
		]);
		for (const document of documents) {
			const body = document.content.split("\n").slice(3).join("\n");
			expect(document.content).toContain(`<!-- content-hash: ${contentHash(body)} -->`);
			expect(document.content).toContain(`<!-- ledger-head: ${gate.ledgerHead} -->`);
		}
		expect(documents[0].content).toContain("> Track projects.\n> Keep records private.");
		expect(documents[1].content).toContain("Only owners may read project records");
		expect(documents[1].content).toContain("constraint · accepted");
		expect(documents[2].content).toContain("Store records in SQLite");
		expect(documents[3].content).toContain("node --test ownership.test.mjs");
		expect(documents[3].content).toContain("Reject access by another owner");
		expect(documents[3].content).toContain("runner-verified, exit 0");
		expect(documents[3].content).toContain(contentHash("ownership tests passed"));
		expect(documents[4].content).toContain("Should archived projects expire?");
		expect(documents[4].content).toContain("One owner per project");
	});
});
