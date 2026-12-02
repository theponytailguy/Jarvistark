import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { installIntegration } from "../src/install.js";

const temporary: string[] = [];
afterEach(async () => {
	await Promise.all(temporary.splice(0).map((path) => rm(path, { recursive: true, force: true })));
});
async function directory() {
	const path = await mkdtemp(join(tmpdir(), "jarvistark-install-"));
	temporary.push(path);
	return path;
}
async function fixture() {
	const source = await directory();
	const workspace = await directory();
	await mkdir(join(source, "bin"));
	await mkdir(join(source, "profiles/accounts-database"), { recursive: true });
	await mkdir(join(source, "skills/jarvistark/references"), { recursive: true });
	await writeFile(join(source, "bin/jarvistark.mjs"), "console.log('Jarvistark');\n");
	await writeFile(
		join(source, "profiles/accounts-database/profile.json"),
		'{"id":"accounts-database"}\n',
	);
	await writeFile(
		join(source, "skills/jarvistark/SKILL.md"),
		'---\nname: jarvistark\ndescription: Plan apps.\n---\nUse $jarvistark:jarvistark with "${CODEX_PLUGIN_ROOT}/profiles/accounts-database/profile.json".\n',
	);
	await writeFile(
		join(source, "skills/jarvistark/references/cli.md"),
		"# CLI\nResolve the shared runtime.\n\n## Native review\nUse record-review after an explicit human decision.\n\n## Workspace review\nKeep approvals with the person.\n",
	);
	return { source, workspace };
}

it("installs a self-contained Cursor integration before intake and safely repeats", async () => {
	const { source, workspace } = await fixture();
	await mkdir(join(workspace, ".cursor/rules"), { recursive: true });
	await writeFile(join(workspace, ".cursor/rules/team.mdc"), "Team instructions");
	expect((await installIntegration(workspace, "cursor", source)).changed).toBe(true);
	expect(await readFile(join(workspace, ".jarvistark-tools/bin/jarvistark.mjs"), "utf8")).toContain(
		"Jarvistark",
	);
	const skill = await readFile(join(workspace, ".cursor/skills/jarvistark/SKILL.md"), "utf8");
	expect(skill).toContain("/jarvistark");
	expect(skill).not.toContain("CODEX_PLUGIN_ROOT");
	const reference = await readFile(
		join(workspace, ".cursor/skills/jarvistark/references/cli.md"),
		"utf8",
	);
	expect(reference).toContain(".jarvistark-tools/bin/jarvistark.mjs");
	expect(reference).toContain("Use record-review after an explicit human decision.");
	expect(reference).toContain("Keep approvals with the person.");
	expect(await readFile(join(workspace, ".cursor/rules/team.mdc"), "utf8")).toBe(
		"Team instructions",
	);
	expect((await installIntegration(workspace, "cursor", source)).changed).toBe(false);
	await rm(source, { recursive: true });
	expect(
		await readFile(
			join(workspace, ".jarvistark-tools/profiles/accounts-database/profile.json"),
			"utf8",
		),
	).toContain("accounts-database");
});

it("preflights conflicts before creating a runtime and preserves local files", async () => {
	const { source, workspace } = await fixture();
	await mkdir(join(workspace, ".cursor/skills/jarvistark"), { recursive: true });
	await writeFile(join(workspace, ".cursor/skills/jarvistark/SKILL.md"), "Locally edited skill");
	await expect(installIntegration(workspace, "cursor", source)).rejects.toThrow("local changes");
	await expect(
		readFile(join(workspace, ".jarvistark-tools/bin/jarvistark.mjs")),
	).rejects.toMatchObject({ code: "ENOENT" });
	expect(await readFile(join(workspace, ".cursor/skills/jarvistark/SKILL.md"), "utf8")).toBe(
		"Locally edited skill",
	);
});

it("rejects symlinked targets and resumes a partially registered installation", async () => {
	const { source, workspace } = await fixture();
	const outside = await directory();
	await symlink(outside, join(workspace, ".agents"), "dir");
	await expect(installIntegration(workspace, "generic", source)).rejects.toThrow(
		"real integration directory",
	);
	await rm(join(workspace, ".agents"));
	await installIntegration(workspace, "generic", source);
	await rm(join(workspace, ".agents/skills/jarvistark"), { recursive: true });
	expect((await installIntegration(workspace, "generic", source)).changed).toBe(true);
	expect(await readFile(join(workspace, ".agents/skills/jarvistark/SKILL.md"), "utf8")).toContain(
		"jarvistark",
	);
	await expect(readFile(join(workspace, ".jarvistark/ledger/events.ndjson"))).rejects.toMatchObject(
		{ code: "ENOENT" },
	);
});
