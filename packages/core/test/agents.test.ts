import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
	InMemoryStorage,
	JarvistarkGate,
	contentHash,
	createAgentHandoff,
	getAgentCatalog,
	getSkillCatalog,
} from "../src/index.js";

const fixture = new URL("../../../fixtures/community-seed-library/", import.meta.url);
const draft = JSON.parse(readFileSync(new URL("inventory.task.json", fixture), "utf8"));
async function setup(taskDraft = draft) {
	const storage = new InMemoryStorage();
	const gate = await JarvistarkGate.create(storage, {
		sourceHash: async () => "source-v1",
		run: async () => ({ exitCode: 0, output: "Behavior checked", executedBy: "fixture-runner" }),
	});
	await gate.recordIntake(readFileSync(new URL("idea.txt", fixture), "utf8"));
	await gate.propose(JSON.parse(readFileSync(new URL("claims.json", fixture), "utf8")));
	await gate.approve(["CLM-001", "CLM-002", "CLM-003", "CLM-004"], "reviewer");
	await gate.proposeTask(taskDraft);
	return { gate, storage };
}

it("creates read-only versioned worker context and guides CLI completion through verification", async () => {
	const { gate, storage } = await setup();
	expect(() => createAgentHandoff(gate, "builder", "TSK-001")).toThrow("awaits approval");
	await gate.approveTask("TSK-001", "reviewer");
	const head = gate.ledgerHead;
	const packet = createAgentHandoff(gate, "builder", "TSK-001");
	expect(packet.agent.name).toBe("jarvistark-builder");
	expect(packet.skill).toBe("jarvistark-implementation");
	expect(packet.taskRevision).toBe(1);
	expect(packet.contextHash).toBe(gate.compilePrompt("TSK-001").contextHash);
	expect(packet.prompt).toContain(draft.execution.design.interfaces[0].contract);
	expect(packet.prompt).not.toContain("jarvistark done TSK-001");
	expect(gate.compilePrompt("TSK-001").content).toContain("jarvistark done TSK-001");
	expect(gate.ledgerHead).toBe(head);
	expect(gate.getTasks()[0].state).toBe("ready");
	expect(createAgentHandoff(await JarvistarkGate.create(storage), "builder", "TSK-001")).toEqual(
		packet,
	);
	await gate.proposeTask({ ...draft, title: "Reviewed replacement" }, "TSK-001");
	expect(() => createAgentHandoff(gate, "builder", "TSK-001")).toThrow("awaits approval");
	await gate.approveTask("TSK-001", "reviewer");
	expect(createAgentHandoff(gate, "builder", "TSK-001").contextHash).not.toBe(packet.contextHash);
});

it("hands implemented attempts to verification and keeps completion evidence gated", async () => {
	const { gate } = await setup();
	await gate.approveTask("TSK-001", "reviewer");
	expect(() => createAgentHandoff(gate, "verifier", "TSK-001")).toThrow("Start and implement");
	await gate.startTask("TSK-001");
	const packet = createAgentHandoff(gate, "verifier", "TSK-001");
	expect(packet.attemptId).toBe(1);
	expect(packet.skill).toBe("jarvistark-verification");
	expect(packet.verification?.action).toBe("return-to-builder");
	expect(packet.prompt).not.toMatch(/jarvistark (start|verify|done) TSK-001/);
	await expect(gate.done("TSK-001")).rejects.toThrow("runner-verified");
	await gate.runChecks("TSK-001");
	const inspect = createAgentHandoff(gate, "verifier", "TSK-001");
	expect(inspect.verification).toMatchObject({
		action: "inspect-and-verify",
		evidencePhase: "development",
		sourceHash: "source-v1",
	});
	expect(inspect.prompt).toContain(`jarvistark verify TSK-001 --head ${gate.ledgerHead}`);
	await gate.verifyChecks("TSK-001", inspect.ledgerHead);
	const resume = createAgentHandoff(gate, "verifier", "TSK-001");
	expect(resume.verification).toMatchObject({
		action: "inspect-and-complete",
		evidencePhase: "verification",
		sourceHash: "source-v1",
	});
	expect(resume.prompt).not.toContain("jarvistark verify TSK-001");
	expect(resume.prompt).toContain("jarvistark done TSK-001");
	expect(resume.prompt).toContain("jarvistark validate");
	await gate.done("TSK-001");
	expect(() => createAgentHandoff(gate, "builder", "TSK-001")).toThrow("unfinished");
	const audit = createAgentHandoff(gate, "verifier", "TSK-001");
	expect(audit.attemptId).toBe(1);
	expect(audit.verification?.action).toBe("audit");
	expect(audit.prompt).not.toMatch(/jarvistark (start|verify|done) TSK-001/);
});

it("routes planning and delivery while declining incomplete or mismatched worker assignments", async () => {
	const { execution: _execution, ...legacy } = draft;
	const { gate } = await setup(legacy);
	await gate.approveTask("TSK-001", "reviewer");
	expect(createAgentHandoff(gate, "planner").complete).toBe(false);
	expect(() => createAgentHandoff(gate, "builder", "TSK-001")).toThrow("execution context");
	expect(() => createAgentHandoff(gate, "planner", "TSK-001")).toThrow("project scope");
	expect(() => createAgentHandoff(gate, "unknown")).toThrow();
	const complete = await setup();
	await complete.gate.approveTask("TSK-001", "reviewer");
	expect(createAgentHandoff(complete.gate, "builder", "TSK-001", { kind: "delivery" }).skill).toBe(
		"jarvistark-delivery",
	);
	expect(() =>
		createAgentHandoff(complete.gate, "builder", "TSK-001", { kind: "verification" }),
	).toThrow("Use the verifier");
	expect(() => createAgentHandoff(complete.gate, "builder", "TSK-001", { sizeBudget: 80 })).toThrow(
		"budget",
	);
	expect(getAgentCatalog().map((agent) => agent.name)).toEqual([
		"jarvistark-planner",
		"jarvistark-builder",
		"jarvistark-verifier",
		"jarvistark-prompt-enhancer",
		"jarvistark-architect",
		"jarvistark-logic-improver",
		"jarvistark-reasoner",
	]);
});

it("gives analysis specialists draft context and exact assignment briefs without allowing execution", async () => {
	const { gate } = await setup();
	await gate.propose({
		id: "PRP-002",
		createdAt: new Date().toISOString(),
		planner: { role: "host-agent" },
		ops: [
			{
				op: "add",
				key: "$candidate",
				claim: {
					kind: "decision",
					origin: "recommended",
					text: "Candidate hosted storage remains under review.",
				},
			},
		],
	});
	const head = gate.ledgerHead;
	const brief = "Preserve local-first behavior.\nClarify retry handling.";
	for (const role of ["prompt-enhancer", "architect", "reasoner"]) {
		const packet = createAgentHandoff(gate, role, undefined, { brief });
		expect(packet.workMode).toBe("analysis");
		expect(packet.kind).toBe("analysis");
		expect(packet.complete).toBe(true);
		expect(packet.executionReady).toBe(false);
		expect(packet.prompt).toContain("Candidate hosted storage remains under review.");
		expect(packet.prompt).toContain('"state": "proposed"');
		expect(packet.prompt).toContain(JSON.stringify(brief));
		expect(packet.briefHash).toBe(contentHash(brief));
		expect(createAgentHandoff(gate, role, "TSK-001", { brief }).taskRevision).toBe(1);
		expect(() => createAgentHandoff(gate, role, "TSK-999")).toThrow("existing task");
		expect(() => createAgentHandoff(gate, role, undefined, { kind: "task" })).toThrow(
			"Analysis specialists",
		);
	}
	expect(gate.ledgerHead).toBe(head);
	const context = gate.getTaskContext("TSK-001");
	context.claims[0].text = "Changed outside the gate";
	expect(gate.getClaim(context.claims[0].id)?.text).not.toBe("Changed outside the gate");
});

it("keeps the logic specialist on approved implementation scope and independent completion", async () => {
	const { gate } = await setup();
	expect(() => createAgentHandoff(gate, "logic-improver")).toThrow("existing task");
	expect(() => createAgentHandoff(gate, "logic-improver", "TSK-001")).toThrow("awaits approval");
	await gate.approveTask("TSK-001", "reviewer");
	const packet = createAgentHandoff(gate, "logic-improver", "TSK-001");
	expect(packet.workMode).toBe("implementation");
	expect(packet.skill).toBe("jarvistark-logic-improvement");
	expect(() => createAgentHandoff(gate, "logic-improver", "TSK-001", { kind: "delivery" })).toThrow(
		"Only a builder",
	);
	expect(packet.prompt).not.toContain("jarvistark done TSK-001");
	await gate.startTask("TSK-001");
	await gate.runChecks("TSK-001");
	await gate.verifyChecks("TSK-001", gate.ledgerHead);
	await gate.done("TSK-001");
	expect(() => createAgentHandoff(gate, "logic-improver", "TSK-001")).toThrow("unfinished");
});

it("preserves repair and resume context across independent worker handoffs", async () => {
	const { gate, storage } = await setup();
	await gate.approveTask("TSK-001", "reviewer");
	await gate.startTask("TSK-001");
	await gate.recordEvidence("TSK-001", {
		checkId: gate.getTasks()[0].checks[0].id,
		command: gate.getTasks()[0].checks[0].command,
		executedBy: "builder",
		output: "Restart lost the saved inventory",
		exitCode: 1,
		at: new Date().toISOString(),
	});
	const repair = createAgentHandoff(gate, "builder", "TSK-001");
	expect(repair.kind).toBe("repair");
	expect(repair.prompt).toContain("Restart lost the saved inventory");
	const verifier = createAgentHandoff(gate, "verifier", "TSK-001");
	expect(verifier.verification?.action).toBe("return-to-builder");
	expect(verifier.prompt).toContain("Return this task to the builder");
	expect(verifier.prompt).not.toMatch(/jarvistark (start|verify|done) TSK-001/);
	await gate.startTask("TSK-001");
	const reopened = await JarvistarkGate.create(storage);
	expect(createAgentHandoff(reopened, "builder", "TSK-001").kind).toBe("resume");
	expect(createAgentHandoff(reopened, "verifier", "TSK-001").attemptId).toBe(2);
	expect(reopened.getTasks()[0].attempts[0].evidence[0].output).toBe(
		"Restart lost the saved inventory",
	);
});

it("chooses planner skills from project state and keeps execution out of planning", async () => {
	const empty = await JarvistarkGate.create(new InMemoryStorage());
	await empty.recordIntake("Track stock");
	expect(createAgentHandoff(empty, "planner").skill).toBe("jarvistark-intake");
	const { gate } = await setup();
	expect(createAgentHandoff(gate, "planner").skill).toBe("jarvistark-environment");
	const ready = structuredClone(draft);
	ready.execution.environment.prerequisites[0].status = "installed";
	const { gate: configured } = await setup(ready);
	expect(createAgentHandoff(configured, "planner").skill).toBe("jarvistark-task-planning");
	await configured.approveTask("TSK-001", "reviewer");
	const head = configured.ledgerHead;
	const packet = createAgentHandoff(configured, "planner");
	expect(packet.skill).toBe("jarvistark-prompts");
	expect(packet.prompt).toContain('"coverage"');
	expect(packet.prompt).not.toContain("Use jarvistark next");
	for (const skill of getSkillCatalog().filter((s) => s.roles.includes("planner"))) {
		const assignment = createAgentHandoff(configured, "planner", undefined, { skill: skill.name });
		expect(assignment.skill).toBe(skill.name);
		expect(assignment.prompt).toContain(skill.method);
		expect(assignment.prompt).toContain(skill.output);
	}
	expect(() =>
		createAgentHandoff(configured, "planner", undefined, { skill: "jarvistark-implementation" }),
	).toThrow("planner skill");
	expect(() =>
		createAgentHandoff(configured, "builder", "TSK-001", { skill: "jarvistark-implementation" }),
	).toThrow("planner skill");
	expect(configured.ledgerHead).toBe(head);
});

it("rejects self-reported success and references long logs without embedding them in advisory work", async () => {
	const { gate } = await setup();
	await gate.approveTask("TSK-001", "reviewer");
	await gate.startTask("TSK-001");
	const { id, command } = gate.getTasks()[0].checks[0];
	const output = "x".repeat(50000);
	await gate.recordEvidence("TSK-001", {
		checkId: id,
		command,
		executedBy: "builder",
		output,
		exitCode: 0,
		at: new Date().toISOString(),
	});
	const verifier = createAgentHandoff(gate, "verifier", "TSK-001");
	expect(verifier.verification).toEqual({ action: "return-to-builder", checkId: id });
	expect(verifier.prompt).not.toMatch(/jarvistark (start|verify|done) TSK-001/);
	for (const role of ["planner", "architect", "reasoner", "prompt-enhancer"]) {
		const packet = createAgentHandoff(gate, role, role === "planner" ? undefined : "TSK-001", {
			sizeBudget: 16000,
		});
		expect(packet.prompt).toContain(contentHash(output));
		expect(packet.prompt).not.toContain("x".repeat(100));
	}
	expect(gate.getTasks()[0].attempts[0].evidence[0].output).toBe(output);
});
