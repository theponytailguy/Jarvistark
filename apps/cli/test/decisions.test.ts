import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { InMemoryStorage, JarvistarkGate } from "@jarvistark/core";
import { expect, it } from "vitest";
import { runCli } from "../src/cli.js";
import { prepareReview, recordHostDecision } from "../src/decisions.js";

async function proposed() {
	const storage = new InMemoryStorage();
	const gate = await JarvistarkGate.create(storage);
	await gate.recordIntake("Track seed packets.");
	await gate.propose({
		id: "PRP-001",
		createdAt: new Date().toISOString(),
		planner: { role: "host-agent" },
		ops: [
			{
				op: "add",
				key: "$track",
				claim: { kind: "requirement", origin: "recommended", text: "Track seed packets." },
			},
		],
	});
	return { gate, storage };
}

it("pins native chat decisions to the exact reviewed state and labels the host attestation", async () => {
	const { gate, storage } = await proposed();
	const review = prepareReview(gate);
	expect(review.claims[0].state).toBe("proposed");
	const decision = {
		reviewedHead: review.reviewedHead,
		by: "founder",
		action: "approve-claims",
		ids: ["CLM-001"],
	};
	await recordHostDecision(gate, decision);
	expect(gate.getClaim("CLM-001")?.state).toBe("accepted");
	expect(gate.getEvents().at(-1)?.reviewMethod).toBe("host-attested");
	expect((await JarvistarkGate.create(storage)).getClaim("CLM-001")?.state).toBe("accepted");
	const head = gate.ledgerHead;
	await expect(recordHostDecision(gate, decision)).rejects.toThrow("Workspace changed");
	await expect(
		recordHostDecision(gate, { ...decision, reviewedHead: head, extra: true }),
	).rejects.toThrow();
	expect(gate.ledgerHead).toBe(head);
});

it("records selected task and rejection decisions without opening a browser", async () => {
	const { gate } = await proposed();
	await recordHostDecision(gate, {
		reviewedHead: gate.ledgerHead,
		by: "founder",
		action: "approve-claims",
		ids: ["CLM-001"],
	});
	await gate.proposeTask({
		title: "Inventory",
		needs: ["CLM-001"],
		checks: [{ command: "node --test", expect: "exit code 0" }],
	});
	await recordHostDecision(gate, {
		reviewedHead: gate.ledgerHead,
		by: "founder",
		action: "approve-tasks",
		ids: ["TSK-001"],
	});
	expect(gate.next()?.task.id).toBe("TSK-001");
	await gate.propose({
		id: "PRP-002",
		createdAt: new Date().toISOString(),
		planner: { role: "host-agent" },
		ops: [
			{
				op: "add",
				key: "$other",
				claim: { kind: "assumption", origin: "inferred", text: "Extra scope" },
			},
		],
	});
	await recordHostDecision(gate, {
		reviewedHead: gate.ledgerHead,
		by: "founder",
		action: "reject-claims",
		ids: ["CLM-002"],
		reason: "Outside the first version",
	});
	expect(gate.getClaim("CLM-002")?.state).toBe("rejected");
});

it("exposes native review through CLI entry points and preserves interactive approval", async () => {
	const workspace = await mkdtemp(join(tmpdir(), "jarvistark-native-review-"));
	let value: unknown;
	const io = {
		write: (result: unknown) => {
			value = result;
		},
		confirm: async () => {
			throw new Error("Human terminal required");
		},
	};
	const invoke = (...args: string[]) => runCli(["--workspace", workspace, ...args], io);
	try {
		const idea = join(workspace, "idea.txt");
		await writeFile(idea, "Track seeds");
		const profile = join(workspace, "profile.json");
		await writeFile(
			profile,
			JSON.stringify({
				id: "seed-profile",
				version: "1",
				supports: [],
				declines: ["payments"],
				scopeQuestions: [{ id: "payments", text: "Need payments?", supported: false }],
			}),
		);
		await invoke("init", idea, "--profile", profile);
		await invoke("review", "--format", "json");
		expect(value).toMatchObject({ schemaVersion: 1, intake: { originalText: "Track seeds" } });
		const payload = join(workspace, "proposal.json");
		await writeFile(
			payload,
			JSON.stringify({
				id: "PRP-001",
				createdAt: new Date().toISOString(),
				planner: { role: "host-agent" },
				ops: [
					{
						op: "add",
						key: "$track",
						claim: { kind: "requirement", origin: "recommended", text: "Track seeds" },
					},
				],
			}),
		);
		await invoke("propose", payload);
		await expect(invoke("approve", "CLM-001", "--by", "founder")).rejects.toThrow(
			"Human terminal required",
		);
		await invoke("review", "--format", "json");
		const review = value as ReturnType<typeof prepareReview>;
		await writeFile(
			payload,
			JSON.stringify({
				reviewedHead: review.reviewedHead,
				by: "founder",
				action: "approve-claims",
				ids: ["CLM-001"],
			}),
		);
		expect(await invoke("record-review", payload)).toBe(0);
		expect(value).toMatchObject({ findings: [{ code: "PROFILE_SCOPE_UNANSWERED" }] });
		await invoke("status");
		expect(value).toMatchObject({ claims: [{ id: "CLM-001", state: "accepted" }] });
	} finally {
		await rm(workspace, { recursive: true, force: true });
	}
});
