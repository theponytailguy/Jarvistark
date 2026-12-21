import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";

const root = fileURLToPath(new URL("../", import.meta.url));
const mode = process.argv[2];
assert.ok(["--pack", "--check"].includes(mode), "Choose --pack or --check");
const json = async (file) => JSON.parse(await readFile(file, "utf8"));
const { version } = await json(join(root, "apps/plugin/.codex-plugin/plugin.json"));
assert.match(version, /^\d+\.\d+\.\d+$/);
const release = join(root, "releases");
const files = new Map();
const checksums = [];
const temp = await mkdtemp(join(tmpdir(), "jarvistark-release-"));
const cli = (dir, ...args) =>
	JSON.parse(
		execFileSync(process.execPath, [join(dir, "bin/jarvistark.mjs"), ...args], {
			cwd: temp,
			encoding: "utf8",
		}),
	);

async function inspect(plugin) {
	const { agents } = cli(plugin, "agents");
	const catalog = cli(plugin, "skills").skills;
	const roles = agents.map((a) => a.name).sort();
	const skills = [...new Set(["jarvistark", ...agents.flatMap((a) => a.skills)])].sort();
	assert.deepEqual(catalog.map((skill) => skill.name).sort(), skills);
	for (const skill of catalog) {
		assert.ok(skill.roles.length && skill.useCase && skill.method && skill.output, skill.name);
	}
	for (const agent of agents)
		assert.ok(agent.useCase && agent.skills.includes(agent.primarySkill), agent.name);
	assert.equal(new Set(roles).size, 7);
	assert.equal(skills.length, 12);
	assert.deepEqual(
		(await readdir(join(plugin, "agents"))).sort(),
		roles.map((name) => `${name}.md`).sort(),
	);
	assert.deepEqual((await readdir(join(plugin, "skills"))).sort(), skills);
	for (const role of roles) {
		const text = await readFile(join(plugin, "agents", `${role}.md`), "utf8");
		assert.ok(text.includes(`\nname: ${role}\n`), role);
	}
	for (const skill of skills) {
		const text = await readFile(join(plugin, "skills", skill, "SKILL.md"), "utf8");
		assert.ok(text.includes(`\nname: ${skill}\n`), skill);
	}
	for (const path of [
		"bin/workspace-review.html",
		"LICENSE",
		"LICENSE-zod",
		"profiles/accounts-database/profile.json",
	])
		assert.ok((await readFile(join(plugin, path))).length, path);
	return { roles, skills };
}

try {
	for (const host of ["codex", "claude", "portable"]) {
		const folder = host === "portable" ? "jarvistark" : `jarvistark-${host}`;
		const name = `jarvistark-${host}-${version}.tar.gz`;
		// Canonical GNU tar metadata makes independent clean builds comparable.
		const tar = execFileSync(
			"tar",
			[
				"--sort=name",
				"--format=gnu",
				"--mtime=@0",
				"--owner=0",
				"--group=0",
				"--numeric-owner",
				"--mode=u+rwX,go+rX,go-w",
				"-cf",
				"-",
				folder,
			],
			{ cwd: join(root, "dist"), maxBuffer: 16 * 1024 * 1024 },
		);
		const archive =
			mode === "--pack" ? gzipSync(tar, { level: 9 }) : await readFile(join(release, name));
		assert.ok(
			gunzipSync(archive).equals(tar),
			`Stale archive: ${name}. Bump the version and run release:pack.`,
		);
		files.set(name, archive);
		checksums.push(`${createHash("sha256").update(archive).digest("hex")}  ${name}\n`);
		execFileSync("tar", ["-xf", "-"], { input: tar, cwd: temp });
		const bundle = join(temp, folder);
		const plugin = host === "portable" ? bundle : join(bundle, "plugins/jarvistark");
		const { roles, skills } = await inspect(plugin);
		const manifest = await json(
			join(plugin, host === "codex" ? ".codex-plugin" : ".claude-plugin", "plugin.json"),
		);
		assert.equal(manifest.version, version);
		if (host !== "portable") {
			const marketplace = await json(
				join(bundle, host === "codex" ? ".agents/plugins" : ".claude-plugin", "marketplace.json"),
			);
			assert.equal(marketplace.name, "jarvistark-local");
			assert.equal(marketplace.plugins[0].name, manifest.name);
			const source = marketplace.plugins[0].source;
			assert.equal(source.path ?? source, "./plugins/jarvistark");
		}
		if (host === "claude") await json(join(plugin, "hooks/hooks.json"));
		if (host === "portable") {
			for (const target of ["cursor", "codex", "generic"]) {
				const app = join(temp, `app for ${target}`);
				await mkdir(app);
				const install = () => cli(plugin, "--workspace", app, "install", target);
				assert.equal(install().changed, true);
				assert.equal(install().changed, false);
				const runtime = join(app, ".jarvistark-tools");
				await inspect(runtime);
				assert.deepEqual(
					(await readdir(join(app, target === "cursor" ? ".cursor" : ".agents", "skills"))).sort(),
					skills,
				);
				if (target !== "generic") {
					const names = await readdir(join(app, `.${target}`, "agents"));
					assert.deepEqual(
						names.sort(),
						roles.map((role) => `${role}.${target === "cursor" ? "md" : "toml"}`).sort(),
					);
				}
				cli(
					runtime,
					"--workspace",
					app,
					"init",
					join(root, "fixtures/community-seed-library/idea.txt"),
				);
				assert.equal(cli(runtime, "--workspace", app, "validate").valid, true);
			}
		}
		console.log(`${name} verified • ${roles.length} agents • ${skills.length} skills`);
	}
	const sums = `SHA256SUMS-${version}.txt`;
	if (mode === "--pack") {
		await mkdir(release, { recursive: true });
		for (const [name, data] of files) await writeFile(join(release, name), data);
		await writeFile(join(release, sums), checksums.join(""));
	} else assert.equal(await readFile(join(release, sums), "utf8"), checksums.join(""));
} finally {
	await rm(temp, { force: true, recursive: true });
}
