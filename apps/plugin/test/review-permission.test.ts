import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const hook = fileURLToPath(new URL("../hooks/review-permission.mjs", import.meta.url));
const invoke = (command: string) =>
	spawnSync(process.execPath, [hook], {
		input: JSON.stringify({ tool_name: "Bash", tool_input: { command } }),
		encoding: "utf8",
	});

it("leaves normal CLI reads to the host's permission flow", () => {
	for (const command of [
		"node jarvistark.mjs status",
		"node jarvistark.mjs next",
		"cat record-review-notes.md",
	]) {
		const result = invoke(command);
		expect(result.status, result.stderr).toBe(0);
		expect(result.stdout).toBe("");
	}
});

it("requests user permission for literal review arguments", () => {
	for (const command of [
		"node jarvistark.mjs record-review decision.json",
		"node 'plugin path/jarvistark.mjs' 'record-review' 'decision.json'",
		'node "plugin path/jarvistark.mjs" "record-review" decision.json',
	]) {
		const result = invoke(command);
		expect(result.status, result.stderr).toBe(0);
		expect(JSON.parse(result.stdout).hookSpecificOutput).toEqual({
			hookEventName: "PreToolUse",
			permissionDecision: "ask",
			permissionDecisionReason: expect.stringContaining("Review the exact Jarvistark decision"),
		});
	}
});

it("blocks when the hook input cannot be inspected", () => {
	const result = spawnSync(process.execPath, [hook], { input: "invalid JSON", encoding: "utf8" });
	expect(result.status).toBe(2);
	expect(result.stderr).toContain("could not inspect");
});

it("blocks a shell payload without a command string", () => {
	const result = spawnSync(process.execPath, [hook], {
		input: JSON.stringify({ tool_input: {} }),
		encoding: "utf8",
	});
	expect(result.status).toBe(2);
	expect(result.stderr).toContain("could not inspect");
});
