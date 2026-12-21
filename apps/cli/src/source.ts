import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { lstat, open, readdir, readlink, realpath } from "node:fs/promises";
import { join, relative, sep } from "node:path";

function excluded(path: string) {
	return (
		path.split("/").some((name) => name === ".git" || name === "node_modules") ||
		path === ".jarvistark" ||
		path.startsWith(".jarvistark/") ||
		path === "docs/plan" ||
		path.startsWith("docs/plan/")
	);
}

/** Includes untracked files. Never run Git or workspace hooks to enumerate inputs. */
export async function workspaceHash(cwd: string) {
	const root = await realpath(cwd);
	const hash = createHash("sha256").update("jarvistark-workspace-v1\n");
	const record = (...fields: (string | number)[]) =>
		hash.update(JSON.stringify(fields)).update("\n");
	async function visit(dir: string, prefix: string) {
		for (const name of (await readdir(dir)).sort()) {
			const path = prefix + name;
			if (excluded(path)) continue;
			const file = join(dir, name);
			const info = await lstat(file);
			if (info.isDirectory()) {
				await visit(file, `${path}/`);
			} else if (info.isSymbolicLink()) {
				// The target is separately hashed at its real location in the tree.
				const target = relative(root, await realpath(file))
					.split(sep)
					.join("/");
				if (
					target === ".." ||
					target.startsWith("../") ||
					excluded(target) ||
					/^[A-Za-z]:/.test(target)
				)
					throw new Error(`Check input links outside the source tree are unsupported: ${path}`);
				record("link", path, await readlink(file));
			} else if (info.isFile()) {
				const fd = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
				try {
					const content = createHash("sha256");
					for await (const chunk of fd.createReadStream({ autoClose: false }))
						content.update(chunk);
					record("file", path, info.mode & 0o777, content.digest("hex"));
				} finally {
					await fd.close();
				}
			} else throw new Error(`Unsupported check input: ${path}`);
		}
	}
	await visit(root, "");
	return `sha256:${hash.digest("hex")}`;
}
