import {
	lstat,
	mkdir,
	mkdtemp,
	open,
	readFile,
	readdir,
	realpath,
	rename,
	rm,
	unlink,
	writeFile,
} from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { getAgentCatalog } from "@jarvistark/core";

export type IntegrationHost = "cursor" | "codex" | "generic";
type Files = Map<string, Buffer>;
type InstallUnit = { path: string; files: Files; directory: boolean };
const missing = (error: unknown) => (error as NodeJS.ErrnoException).code === "ENOENT";

async function exists(path: string) {
	try {
		return await lstat(path);
	} catch (error) {
		if (missing(error)) return undefined;
		throw error;
	}
}

async function readTree(root: string): Promise<Files> {
	const files: Files = new Map();
	async function visit(path: string) {
		const stat = await lstat(path);
		if (stat.isSymbolicLink())
			throw new Error(`Refusing a symbolic link in the integration: ${path}`);
		if (stat.isDirectory()) {
			for (const name of (await readdir(path)).sort()) await visit(join(path, name));
		} else if (stat.isFile()) files.set(relative(root, path), await readFile(path));
		else throw new Error(`Expected a regular integration file: ${path}`);
	}
	await visit(root);
	return files;
}

async function safeParents(root: string, path: string, create: boolean) {
	let current = root;
	for (const name of relative(root, path).split(sep).filter(Boolean)) {
		current = join(current, name);
		if (create)
			await mkdir(current).catch((error) => {
				if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
			});
		const stat = await exists(current);
		if (!stat) return;
		if (stat.isSymbolicLink() || !stat.isDirectory())
			throw new Error(`Expected a real integration directory: ${current}`);
	}
}

async function identical(root: string, unit: InstallUnit) {
	const target = join(root, unit.path);
	await safeParents(root, dirname(target), false);
	const stat = await exists(target);
	if (!stat) return false;
	if (
		stat.isSymbolicLink() ||
		stat.isDirectory() !== unit.directory ||
		(!unit.directory && !stat.isFile())
	)
		throw new Error(`Refusing an unsafe integration target: ${target}`);
	const files = unit.directory ? await readTree(target) : new Map([["", await readFile(target)]]);
	if (
		files.size !== unit.files.size ||
		[...unit.files].some(([path, content]) => !files.get(path)?.equals(content))
	)
		throw new Error(
			`Integration target has local changes: ${target}. Preserve it and choose a clean installation target.`,
		);
	return true;
}

async function bundleRoot(requested?: string) {
	if (requested) return realpath(resolve(requested));
	const moduleDirectory = dirname(fileURLToPath(import.meta.url));
	for (const candidate of [
		resolve(moduleDirectory, ".."),
		resolve(moduleDirectory, "../../../dist/jarvistark"),
	]) {
		if ((await exists(join(candidate, "bin/jarvistark.mjs")))?.isFile()) return realpath(candidate);
	}
	throw new Error("Build the portable Jarvistark bundle before installing an integration.");
}

function installedText(path: string, content: Buffer, host: IntegrationHost): Buffer {
	if (!path.endsWith(".md") && !path.endsWith(".yaml")) return content;
	let text = content.toString("utf8").replaceAll("${CODEX_PLUGIN_ROOT}", ".jarvistark-tools");
	if (path === join("jarvistark", "references", "cli.md")) {
		text = [
			"# Installed project runtime",
			"",
			"This project's self-contained runtime is in `.jarvistark-tools/`. Run commands from the app workspace root using Node.js 22 or later.",
			"",
			"```sh",
			'node ".jarvistark-tools/bin/jarvistark.mjs" --help',
			'node ".jarvistark-tools/bin/jarvistark.mjs" --workspace "." status',
			"```",
			"",
			"Resolve the executable and workspace to absolute paths before handing them to another skill. The bundled account profile is `.jarvistark-tools/profiles/accounts-database/profile.json`.",
			"",
			text,
		].join("\n");
	}
	if (host === "cursor")
		text = text.replaceAll("$jarvistark:", "/").replace(/\$(jarvistark(?:-[a-z-]+)?)/g, "/$1");
	return Buffer.from(text);
}

/** Project-local installation. Preflight prevents overwriting user-owned files.
 * The runtime is committed first, then complete skill folders and the rule file.
 * A retry resumes an interrupted install by accepting identical completed units. */
export async function installIntegration(
	workspace: string,
	host: IntegrationHost,
	runtimeRoot?: string,
) {
	if (!["cursor", "codex", "generic"].includes(host))
		throw new Error("Choose cursor, codex or generic for the integration host.");
	const root = await realpath(resolve(workspace));
	const source = await bundleRoot(runtimeRoot);
	const runtime: Files = new Map();
	for (const directory of ["bin", "skills", "profiles"]) {
		for (const [path, content] of await readTree(join(source, directory)))
			runtime.set(join(directory, path), content);
	}
	for (const license of ["LICENSE", "LICENSE-zod"]) {
		const path = join(source, license);
		if (await exists(path)) {
			const stat = await lstat(path);
			if (!stat.isFile() || stat.isSymbolicLink())
				throw new Error(`Expected a regular integration file: ${path}`);
			runtime.set(license, await readFile(path));
		}
	}
	if (
		!runtime.has(join("bin", "jarvistark.mjs")) ||
		!runtime.has(join("skills", "jarvistark", "SKILL.md"))
	)
		throw new Error(
			"The integration bundle needs bin/jarvistark.mjs and skills/jarvistark/SKILL.md.",
		);
	const skillRoot = host === "cursor" ? ".cursor/skills" : ".agents/skills";
	const units: InstallUnit[] = [{ path: ".jarvistark-tools", files: runtime, directory: true }];
	if (await exists(join(source, "agents"))) {
		const definitions = await readTree(join(source, "agents"));
		for (const [file, content] of definitions) {
			runtime.set(join("agents", file), content);
			if (host === "generic") continue;
			const agent = getAgentCatalog().find((entry) => `${entry.name}.md` === file);
			if (!agent) throw new Error(`Unexpected agent definition: ${file}`);
			const match = content.toString("utf8").match(/^---\r?\n[\s\S]*?\r?\n---\r?\n([\s\S]+)$/);
			if (!match) throw new Error(`Expected agent frontmatter and instructions: ${file}`);
			const body = match[1];
			const text =
				host === "codex"
					? [
							`name = ${JSON.stringify(agent.name)}`,
							`description = ${JSON.stringify(agent.description)}`,
							`developer_instructions = ${JSON.stringify(body.replaceAll("../skills/", "../../.agents/skills/"))}`,
							"",
						].join("\n")
					: `---\nname: ${agent.name}\ndescription: ${JSON.stringify(agent.description)}\nmodel: inherit\n---\n${body}`;
			units.push({
				path: join(
					host === "codex" ? ".codex/agents" : ".cursor/agents",
					`${agent.name}.${host === "codex" ? "toml" : "md"}`,
				),
				directory: false,
				files: new Map([["", Buffer.from(text)]]),
			});
		}
	}
	for (const name of (await readdir(join(source, "skills"))).sort()) {
		if (!/^jarvistark(?:-[a-z0-9-]+)?$/.test(name))
			throw new Error(`Unexpected skill in Jarvistark bundle: ${name}`);
		const files = await readTree(join(source, "skills", name));
		units.push({
			path: join(skillRoot, name),
			directory: true,
			files: new Map(
				[...files].map(([path, content]) => [path, installedText(join(name, path), content, host)]),
			),
		});
	}
	if (host === "cursor")
		units.push({
			path: ".cursor/rules/jarvistark.mdc",
			directory: false,
			files: new Map([
				[
					"",
					Buffer.from(
						[
							"---",
							"description: Plan and implement reviewed Jarvistark tasks with recorded check evidence.",
							"alwaysApply: false",
							"---",
							"",
							"For a Jarvistark planning or build request, read `.cursor/skills/jarvistark/SKILL.md` and follow that workflow.",
							"Run the bundled engine from the app workspace root with `node .jarvistark-tools/bin/jarvistark.mjs --workspace .`.",
							"Propose changes through the engine, keep approval decisions with the person, and record actual check evidence.",
							"",
						].join("\n"),
					),
				],
			]),
		});
	const lockPath = join(root, ".jarvistark-install.lock");
	const lock = await open(lockPath, "wx", 0o600).catch((error) => {
		if ((error as NodeJS.ErrnoException).code === "EEXIST")
			throw new Error(
				"Another Jarvistark integration install is running. Inspect .jarvistark-install.lock before retrying an abandoned install.",
			);
		throw error;
	});
	let staging: string | undefined;
	let changed = false;
	try {
		await lock.writeFile(JSON.stringify({ pid: process.pid, host }));
		const pending: InstallUnit[] = [];
		for (const unit of units) if (!(await identical(root, unit))) pending.push(unit);
		const preparedRoot = await mkdtemp(join(root, ".jarvistark-install-"));
		staging = preparedRoot;
		for (const [index, unit] of pending.entries()) {
			const prepared = join(preparedRoot, String(index));
			if (unit.directory) await mkdir(prepared);
			for (const [path, content] of unit.files) {
				const file = unit.directory ? join(prepared, path) : prepared;
				await mkdir(dirname(file), { recursive: true });
				await writeFile(file, content, { flag: "wx" });
			}
		}
		for (const [index, unit] of pending.entries()) {
			await safeParents(root, dirname(join(root, unit.path)), true);
			if (await identical(root, unit)) continue;
			await rename(join(preparedRoot, String(index)), join(root, unit.path));
			changed = true;
		}
		return {
			host,
			workspace: root,
			runtime: join(root, ".jarvistark-tools"),
			skillRoot: join(root, skillRoot),
			changed,
			files: units.flatMap((unit) => [...unit.files.keys()].map((file) => join(unit.path, file))),
		};
	} finally {
		if (staging) await rm(staging, { recursive: true, force: true });
		await lock.close();
		await unlink(lockPath);
	}
}
