import { cp, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

await import("./package-codex-plugin.mjs");
await import("./package-claude-plugin.mjs");

const repo = fileURLToPath(new URL("../", import.meta.url));
const dist = join(repo, "dist");
const destination = join(dist, "jarvistark");
await mkdir(dist, { recursive: true });
const staging = await mkdtemp(join(dist, "jarvistark-portable-"));
try {
	await cp(join(dist, "jarvistark-claude/plugins/jarvistark"), staging, { recursive: true });
	await cp(join(repo, "apps/plugin/README.md"), join(staging, "README.md"));
	await rm(destination, { recursive: true, force: true });
	await rename(staging, destination);
} finally {
	await rm(staging, { recursive: true, force: true });
}
console.log(`Packaged portable agent runtime at ${destination}`);
