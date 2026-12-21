import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { JarvistarkGate, checkArguments } from "@jarvistark/core";
import { afterEach, expect, it } from "vitest";
import { LocalRunner } from "../src/runner.js";
import { FileStorage } from "../src/storage.js";

const dirs: string[] = [];
afterEach(async () => {
	await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function project() {
	const dir = await mkdtemp(join(tmpdir(), "jarvistark verification "));
	dirs.push(dir);
	const store = await FileStorage.open(dir, true);
	const runner = new LocalRunner(dir);
	const reload = () => JarvistarkGate.create(store, runner);
	const gate = await reload();
	const fixture = new URL("../../../fixtures/freelancer-tracker/", import.meta.url);
	await gate.recordIntake(await readFile(new URL("idea.txt", fixture), "utf8"));
	await gate.propose(JSON.parse(await readFile(new URL("claims.json", fixture), "utf8")));
	await gate.approve(["CLM-001", "CLM-002", "CLM-003"], "fixture-reviewer");
	const script = join(dir, "check file.mjs");
	await writeFile(script, "console.log('checked')");
	const draft = {
		title: "Review",
		needs: ["CLM-001"],
		checks: [
			{ command: 'node "check file.mjs"', expect: "script passes" },
			{ command: 'node --check "check file.mjs"', expect: "valid syntax" },
		],
	};
	const { id } = await gate.proposeTask(draft);
	await gate.approveTask(id, "fixture-reviewer");
	await gate.startTask(id);
	return { dir, gate, store, runner, id, reload, script, draft };
}

it("pins verification to a current development run and refuses changed files at completion", async () => {
	const { gate, dir, id, reload, script } = await project();
	const stale = gate.ledgerHead;
	await expect(gate.verifyChecks(id, stale)).rejects.toThrow("development evidence");
	await gate.runChecks(id);
	await expect(gate.done(id)).rejects.toThrow("verification evidence");
	await expect(gate.verifyChecks(id, stale)).rejects.toThrow("Workspace changed");
	await writeFile(script, "console.log('edited')");
	await expect(gate.verifyChecks(id, gate.ledgerHead)).rejects.toThrow("Source changed");
	await gate.runChecks(id);
	const verifier = await reload();
	const task = await verifier.verifyChecks(id, gate.ledgerHead);
	const evidence = task.attempts[0].evidence;
	expect(evidence.map((e) => e.phase)).toEqual([
		"development",
		"development",
		"development",
		"development",
		"verification",
		"verification",
	]);
	expect(evidence[2].sourceHash).toMatch(/^sha256:[a-f0-9]{64}$/);
	expect(evidence[2].sourceHash).toBe(evidence[5].sourceHash);
	expect(evidence[2].runHead).not.toBe(evidence[5].runHead);
	await expect(verifier.verifyChecks(id, verifier.ledgerHead)).rejects.toThrow(
		"development evidence",
	);
	await writeFile(join(dir, "new-module.mjs"), "export default 2");
	await expect((await reload()).done(id)).rejects.toThrow("Source changed");
	expect((await reload()).getTasks()[0].state).toBe("in-progress");
}, 15000);

it("records a failure and stops the suite if a check changes its own inputs", async () => {
	const { gate, id, script } = await project();
	await writeFile(
		script,
		`import {writeFileSync} from "node:fs";writeFileSync("result.mjs","changed")`,
	);
	const task = await gate.runChecks(id);
	expect(task.state).toBe("failed");
	expect(task.attempts[0].evidence).toHaveLength(1);
	expect(task.checks[0].result?.output).toContain("Workspace changed");
	await expect(gate.verifyChecks(id, gate.ledgerHead)).rejects.toThrow("development evidence");
});

it("ignores the journal and generated plans, and rejects links to external inputs", async () => {
	const { runner, dir } = await project();
	const first = await runner.sourceHash();
	await mkdir(join(dir, "docs", "plan"), { recursive: true });
	await writeFile(join(dir, "docs", "plan", "brief.md"), "generated");
	expect(await runner.sourceHash()).toBe(first);
	await symlink(fileURLToPath(import.meta.url), join(dir, "external.mjs"));
	await expect(runner.sourceHash()).rejects.toThrow("outside the source tree");
});

it("serializes check processes and releases a failed execution lock", async () => {
	const { store } = await project();
	const competing = await FileStorage.open(store.root);
	await expect(
		store.withExecutionLock(() => competing.withExecutionLock(async () => 0)),
	).rejects.toThrow("is active");
	expect(await competing.withExecutionLock(async () => 1)).toBe(1);
});

it("rejects shell commands before review and at execution, including old approved commands", async () => {
	const { runner, gate, draft } = await project();
	for (const command of [
		"node test.mjs && echo ok",
		"node test | cat",
		"node > results",
		"node $(pwd)",
		"sh -c 'true'",
		"node 'unmatched",
		"node\nnode",
		"SECRET=abc node",
	]) {
		await expect(runner.run(command)).rejects.toThrow("direct executable");
		await expect(
			gate.proposeTask({ ...draft, checks: [{ command, expect: "ok" }] }),
		).rejects.toThrow("direct executable");
	}
	expect(checkArguments(`node "a b" 'x+y' ""`)).toEqual(["node", "a b", "x+y", ""]);
});

it("uses a clean environment and disposable home for each check", async () => {
	const { runner } = await project();
	const key = "JARVISTARK_PRIVATE_FIXTURE";
	process.env[key] = "private-value";
	try {
		const command = `node -e 'console.log(process.env.${key} ?? "absent", process.env.HOME)'`;
		const a = await runner.run(command);
		const b = await runner.run(command);
		expect(a.exitCode).toBe(0);
		expect(a.output).toContain("absent");
		expect(a.output).not.toBe(b.output);
	} finally {
		delete process.env[key];
	}
});
