import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { InMemoryStorage, JarvistarkGate, Profile, assessProfile } from "../src/index.js";

const data = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const profile = Profile.parse(data("../../../profiles/accounts-database/profile.json"));
const supported = data("../../../profiles/accounts-database/scope.example.json");

describe("reviewed profile scope", () => {
	it("declines the attendance example through structured scope answers", () => {
		const findings = assessProfile(
			profile,
			data("../../../fixtures/college-attendance/scope.json"),
		);
		expect(findings.map((finding) => finding.path)).toEqual([
			"multiple-user-roles",
			"notifications",
		]);
		expect(findings.every((finding) => finding.code === "PROFILE_SCOPE_DECLINED")).toBe(true);
	});

	it("blocks approval and execution until scope fits, preserves reviews across reloads", async () => {
		const storage = new InMemoryStorage();
		let gate = await JarvistarkGate.create(storage, {
			sourceHash: async () => "source-v1",
			run: async () => ({ exitCode: 0, output: "passed", executedBy: "test-runner" }),
		});
		await gate.recordIntake("Track seed packets.", undefined, profile);
		await gate.propose({
			id: "PRP-001",
			planner: { role: "host-agent" },
			createdAt: new Date().toISOString(),
			ops: [
				{
					op: "add",
					key: "$track",
					claim: { kind: "requirement", origin: "recommended", text: "Track seed packets." },
				},
			],
		});
		await gate.approve(["CLM-001"], "reviewer");
		await gate.proposeTask({
			title: "Inventory",
			needs: ["CLM-001"],
			checks: [{ command: "node --test", expect: "exit code 0" }],
		});
		await expect(gate.approveTask("TSK-001", "reviewer")).rejects.toThrow("Review scope");
		expect(
			gate.getPlan().findings.some((finding) => finding.code === "PROFILE_SCOPE_UNANSWERED"),
		).toBe(true);
		await gate.recordScope({ ...supported, notifications: true }, "founder");
		expect((await gate.validate()).valid).toBe(false);
		expect(gate.next()).toBeNull();
		await gate.recordScope(supported, "founder");
		await gate.approveTask("TSK-001", "reviewer");
		await gate.startTask("TSK-001");
		await gate.runChecks("TSK-001");
		await gate.verifyChecks("TSK-001", gate.ledgerHead);
		await gate.done("TSK-001");
		gate = await JarvistarkGate.create(storage);
		expect((await gate.validate()).valid).toBe(true);
		expect(gate.getIntake()?.profile).toEqual(profile);
		expect(gate.getTasks()[0].state).toBe("done");
		await gate.recordScope({ ...supported, payments: true }, "founder");
		expect(gate.getTasks()[0].state).toBe("blocked");
		await expect(gate.startTask("TSK-001")).rejects.toThrow();
	});

	it("rejects malformed selections and unknown answers and requires own answers", async () => {
		for (const value of [null, false, "", 0]) {
			const gate = await JarvistarkGate.create(new InMemoryStorage());
			await expect(gate.recordIntake("Idea", undefined, value)).rejects.toThrow();
			expect(gate.getEvents()).toEqual([]);
		}
		const gate = await JarvistarkGate.create(new InMemoryStorage());
		await gate.recordIntake("Idea", undefined, profile);
		await expect(gate.recordScope({ unknown: true }, "founder")).rejects.toThrow("Unknown scope");
		const custom = Profile.parse({
			...profile,
			scopeQuestions: [{ id: "constructor", text: "Use it?", supported: true }],
		});
		expect(assessProfile(custom)[0].code).toBe("PROFILE_SCOPE_UNANSWERED");
	});
});
