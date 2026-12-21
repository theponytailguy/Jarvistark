import { readFileSync, readdirSync } from "node:fs";
import { getAgentCatalog, getSkillCatalog } from "@jarvistark/core";
import { expect, it } from "vitest";
import { runCli } from "../src/cli.js";

async function query(...args: string[]) {
	const output: unknown[] = [];
	const code = await runCli(["--workspace", "no-such-project", ...args], {
		write: (value) => output.push(value),
		confirm: async () => {
			throw new Error("Catalog reads never require approval");
		},
	});
	expect(code).toBe(0);
	expect(output).toHaveLength(1);
	return output[0];
}

it("lists the installed agents and skills before project setup", async () => {
	const agents = getAgentCatalog();
	const skills = getSkillCatalog();
	expect(await query("agents")).toEqual({ schemaVersion: 1, agents });
	expect(await query("skills", "--format", "json")).toEqual({ schemaVersion: 1, skills });
	expect(agents).toHaveLength(7);
	expect(skills).toHaveLength(12);
	const plugin = new URL("../../plugin/", import.meta.url);
	expect(
		readdirSync(new URL("agents/", plugin))
			.filter((file) => file.endsWith(".md"))
			.sort(),
	).toEqual(agents.map((a) => `${a.name}.md`).sort());
	expect(readdirSync(new URL("skills/", plugin)).sort()).toEqual(skills.map((s) => s.name).sort());
	for (const a of agents) {
		expect(a.skills).toContain(a.primarySkill);
		const doc = readFileSync(new URL(`agents/${a.name}.md`, plugin), "utf8");
		expect(doc).toContain(`name: ${a.name}\n`);
		for (const id of a.skills) expect(skills.find((s) => s.name === id)?.roles).toContain(a.role);
	}
	for (const s of skills) {
		expect(s.roles.length).toBeGreaterThan(0);
		const doc = readFileSync(new URL(`skills/${s.name}/SKILL.md`, plugin), "utf8");
		expect(doc).toContain(`name: ${s.name}\n`);
		for (const field of [s.useCase, s.purpose, s.method, s.output])
			expect(field.trim()).toBeTruthy();
	}
});

it("prefers exact short and full names and searches practical examples", async () => {
	const full = await query("skills", "jarvistark-verification");
	expect(await query("skills", "Verification")).toEqual(full);
	expect(full).toEqual({
		schemaVersion: 1,
		skills: [expect.objectContaining({ name: "jarvistark-verification", roles: ["verifier"] })],
	});
	expect(await query("agents", "retry", "--format", "text")).toContain("jarvistark-logic-improver");
	expect(await query("skills", "CSV IMPORT", "--format", "text")).toContain(
		"jarvistark-architecture",
	);
	expect(await query("agents", "builder", "--format", "text")).toContain("jarvistark-delivery");
	expect(await query("skills", "absent-specialty")).toEqual({ schemaVersion: 1, skills: [] });
	expect(await query("agents", "absent-specialty", "--format", "text")).toBe("No matching agents.");
});

it("rejects invalid catalog arguments and misplaced skill selectors", async () => {
	await expect(query("agents", "a", "b")).rejects.toThrow("one search term");
	await expect(query("skills", "  ")).rejects.toThrow("search term");
	await expect(query("agents", "--format", "xml")).rejects.toThrow("json");
	await expect(query("skills", "--skill", "jarvistark-intake")).rejects.toThrow("planner handoffs");
});
