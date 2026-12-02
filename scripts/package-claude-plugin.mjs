import { copyFile, cp, mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const repo = fileURLToPath(new URL("../", import.meta.url));
const pluginSource = join(repo, "apps/plugin");
const dist = join(repo, "dist");
const destination = join(dist, "jarvistark-claude");
const coreRequire = createRequire(join(repo, "packages/core/package.json"));
const zodDirectory = dirname(coreRequire.resolve("zod/package.json"));

const readme = `# Jarvistark for Claude Code

Requires Node.js 22 or later and Claude Code 2.1.295 or later. The review permission hook uses failure blocking from that Claude Code release.

Register this marketplace directory and install the plugin from your terminal.

\`\`\`sh
claude plugin marketplace add "/absolute/path/to/jarvistark-claude"
claude plugin install jarvistark@jarvistark-local
\`\`\`

Start a Claude Code session in the app repository and run the entry skill.

\`\`\`text
/jarvistark:jarvistark Help me plan a community seed library.
\`\`\`

The main conversation coordinates seven agents, including specialists for prompt enhancement, architecture, logic improvement and reasoning alongside the planner, builder and independent verifier. Twelve skills cover the entry workflow and its planning, analysis, implementation, verification and delivery stages. The bundled CLI preserves reviewed intent, versioned handoffs and check evidence in the app repository. Review decisions through the host workflow or interactive terminal. A local browser review is also available when requested.

For a direct local load during development, use \`claude --plugin-dir "/absolute/path/to/jarvistark-claude/plugins/jarvistark"\`.

The plugin includes its runtime dependencies and versioned profiles. Its executable is \`plugins/jarvistark/bin/jarvistark.mjs\`. Run it with Node and \`--help\` for CLI commands.
`;

await mkdir(dist, { recursive: true });
const staging = await mkdtemp(join(dist, "jarvistark-claude-"));
try {
	const marketplaceConfig = join(staging, ".claude-plugin");
	const plugin = join(staging, "plugins/jarvistark");
	await Promise.all([
		mkdir(marketplaceConfig, { recursive: true }),
		mkdir(join(plugin, ".claude-plugin"), { recursive: true }),
		mkdir(join(plugin, "bin"), { recursive: true }),
	]);
	await Promise.all([
		copyFile(
			join(pluginSource, "claude-marketplace.json"),
			join(marketplaceConfig, "marketplace.json"),
		),
		writeFile(join(staging, "README.md"), readme),
		copyFile(
			join(pluginSource, ".claude-plugin/plugin.json"),
			join(plugin, ".claude-plugin/plugin.json"),
		),
		cp(join(pluginSource, "skills"), join(plugin, "skills"), { recursive: true }),
		cp(join(pluginSource, "agents"), join(plugin, "agents"), { recursive: true }),
		cp(join(pluginSource, "hooks"), join(plugin, "hooks"), { recursive: true }),
		cp(join(repo, "profiles"), join(plugin, "profiles"), { recursive: true }),
		copyFile(
			join(repo, "apps/cli/dist/workspace-review.html"),
			join(plugin, "bin/workspace-review.html"),
		),
		copyFile(join(repo, "LICENSE"), join(plugin, "LICENSE")),
		copyFile(join(zodDirectory, "LICENSE"), join(plugin, "LICENSE-zod")),
		build({
			absWorkingDir: repo,
			entryPoints: ["apps/cli/dist/main.js"],
			outfile: join(plugin, "bin/jarvistark.mjs"),
			bundle: true,
			platform: "node",
			format: "esm",
			target: "node22",
		}),
	]);
	await rm(destination, { recursive: true, force: true });
	await rename(staging, destination);
} finally {
	await rm(staging, { recursive: true, force: true });
}

console.log(`Packaged Claude Code marketplace at ${destination}`);
