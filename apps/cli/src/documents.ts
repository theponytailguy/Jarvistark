import { randomUUID } from "node:crypto";
import { lstat, mkdir, open, readFile, rename, unlink } from "node:fs/promises";
import { join, parse, resolve } from "node:path";
import { type JarvistarkGate, type ValidationFinding, renderPlanDocuments } from "@jarvistark/core";

const missing = (error: unknown) => (error as NodeJS.ErrnoException).code === "ENOENT";

async function directory(path: string, create: boolean): Promise<boolean> {
	const absolute = resolve(path);
	const root = parse(absolute).root;
	let current = root;
	for (const component of absolute.slice(root.length).split(/[\\/]/).filter(Boolean)) {
		current = join(current, component);
		try {
			if (create)
				await mkdir(current).catch((error) => {
					if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
				});
			const stat = await lstat(current);
			if (stat.isSymbolicLink() || !stat.isDirectory())
				throw new Error(`Expected a real plan directory: ${current}`);
		} catch (error) {
			if (missing(error) && !create) return false;
			throw error;
		}
	}
	return true;
}

async function regularFile(path: string): Promise<boolean> {
	try {
		const stat = await lstat(path);
		if (stat.isSymbolicLink() || !stat.isFile())
			throw new Error(`Refusing non-regular plan file: ${path}`);
		return true;
	} catch (error) {
		if (missing(error)) return false;
		throw error;
	}
}

/** Explicit export regenerates managed documents. Unknown files remain owned by
 * the user, and an unsafe target is rejected before any document is written. */
export async function exportPlanDocuments(root: string, gate: JarvistarkGate) {
	const documents = renderPlanDocuments(gate);
	const target = resolve(root, "docs/plan");
	await directory(target, true);
	for (const document of documents) {
		const path = resolve(root, document.path);
		if (await regularFile(path)) {
			const existing = await readFile(path, "utf8");
			if (!existing.startsWith("<!-- content-hash: sha256:"))
				throw new Error(`Refusing to overwrite an unmanaged plan document: ${path}`);
		}
	}
	for (const document of documents) {
		const path = resolve(root, document.path);
		const temporary = join(target, `.plan-${randomUUID()}.tmp`);
		try {
			const file = await open(temporary, "wx", 0o644);
			try {
				await file.writeFile(document.content);
				await file.sync();
			} finally {
				await file.close();
			}
			await directory(target, false);
			await regularFile(path);
			await rename(temporary, path);
		} finally {
			await unlink(temporary).catch((error) => {
				if (!missing(error)) throw error;
			});
		}
	}
	return { files: documents.map((document) => document.path), ledgerHead: gate.ledgerHead };
}

/** Validation is read-only. Once docs/plan exists, every managed projection must
 * match the current journal exactly, including content and source ledger head. */
export async function validatePlanDocuments(
	root: string,
	gate: JarvistarkGate,
): Promise<ValidationFinding[]> {
	const findings: ValidationFinding[] = [];
	try {
		if (!(await directory(resolve(root, "docs/plan"), false))) return findings;
	} catch (error) {
		return [
			{
				code: "PLAN_PATH_UNSAFE",
				severity: "error",
				path: "docs/plan",
				message: (error as Error).message,
			},
		];
	}
	for (const document of renderPlanDocuments(gate)) {
		try {
			const path = resolve(root, document.path);
			if (!(await regularFile(path))) {
				findings.push({
					code: "PLAN_DOCUMENT_MISSING",
					severity: "error",
					path: document.path,
					message: `Generated plan document is missing: ${document.path}`,
				});
				continue;
			}
			if ((await readFile(path, "utf8")) !== document.content)
				findings.push({
					code: "PLAN_DOCUMENT_STALE",
					severity: "error",
					path: document.path,
					message: `Generated plan document differs from the current journal: ${document.path}. Regenerate the plan export.`,
				});
		} catch (error) {
			findings.push({
				code: "PLAN_PATH_UNSAFE",
				severity: "error",
				path: document.path,
				message: (error as Error).message,
			});
		}
	}
	return findings;
}
