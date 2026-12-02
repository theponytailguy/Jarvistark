import {
	mkdir,
	mkdtemp,
	readFile,
	readdir,
	rm,
	symlink,
	unlink,
	writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { InMemoryStorage, JarvistarkGate, contentHash } from "@jarvistark/core";
import { afterEach, describe, expect, it } from "vitest";
import { exportPlanDocuments, validatePlanDocuments } from "../src/documents.js";

const temporary: string[] = [];
afterEach(async () => {
	await Promise.all(temporary.splice(0).map((path) => rm(path, { recursive: true, force: true })));
});

async function setup() {
	const root = await mkdtemp(join(tmpdir(), "jarvistark-documents-"));
	temporary.push(root);
	const gate = await JarvistarkGate.create(new InMemoryStorage());
	await gate.recordIntake("Build a private project tracker.");
	return { root, gate };
}

describe("managed plan export and validation", () => {
	it("allows absent exports and detects edits, rehashed stale output and missing documents", async () => {
		const { root, gate } = await setup();
		expect(await validatePlanDocuments(root, gate)).toEqual([]);
		expect(await readdir(root)).toEqual([]);
		const exported = await exportPlanDocuments(root, gate);
		expect(exported.files).toHaveLength(5);
		expect(await validatePlanDocuments(root, gate)).toEqual([]);
		const path = join(root, "docs/plan/brief.md");
		const original = await readFile(path, "utf8");
		const changed = original.replace("Build a private project tracker.", "Build an unrelated app.");
		const body = changed.split("\n").slice(3).join("\n");
		await writeFile(
			path,
			changed.replace(/^<!-- content-hash: .* -->/, `<!-- content-hash: ${contentHash(body)} -->`),
		);
		expect(await validatePlanDocuments(root, gate)).toMatchObject([
			{ code: "PLAN_DOCUMENT_STALE", path: "docs/plan/brief.md" },
		]);
		await exportPlanDocuments(root, gate);
		expect(await readFile(path, "utf8")).toBe(original);
		await gate.recordClarification("SESS-001", {
			id: "Q1",
			text: "Who owns a record?",
			answer: "One signed-in user.",
			answeredAt: "2026-10-12T09:00:00.000Z",
		});
		expect(await validatePlanDocuments(root, gate)).toHaveLength(5);
		await exportPlanDocuments(root, gate);
		await unlink(join(root, "docs/plan/tasks.md"));
		expect(await validatePlanDocuments(root, gate)).toMatchObject([
			{ code: "PLAN_DOCUMENT_MISSING", path: "docs/plan/tasks.md" },
		]);
	});

	it("rejects symlink directories and files without changing their targets", async () => {
		const { root, gate } = await setup();
		const outside = await mkdtemp(join(tmpdir(), "jarvistark-documents-target-"));
		temporary.push(outside);
		await symlink(outside, join(root, "docs"), "dir");
		await expect(exportPlanDocuments(root, gate)).rejects.toThrow("real plan directory");
		expect(await validatePlanDocuments(root, gate)).toMatchObject([{ code: "PLAN_PATH_UNSAFE" }]);
		expect(await readdir(outside)).toEqual([]);
		await unlink(join(root, "docs"));
		await exportPlanDocuments(root, gate);
		const externalFile = join(outside, "private.md");
		await writeFile(externalFile, "Original external data");
		await unlink(join(root, "docs/plan/brief.md"));
		await symlink(externalFile, join(root, "docs/plan/brief.md"));
		await expect(exportPlanDocuments(root, gate)).rejects.toThrow("non-regular plan file");
		expect(await validatePlanDocuments(root, gate)).toMatchObject([
			{ code: "PLAN_PATH_UNSAFE", path: "docs/plan/brief.md" },
		]);
		expect(await readFile(externalFile, "utf8")).toBe("Original external data");
	});

	it("preflights all targets and preserves unmanaged documents", async () => {
		const { root, gate } = await setup();
		await mkdir(join(root, "docs/plan"), { recursive: true });
		await writeFile(join(root, "docs/plan/tasks.md"), "Handwritten task notes");
		await expect(exportPlanDocuments(root, gate)).rejects.toThrow("unmanaged plan document");
		expect(await readdir(join(root, "docs/plan"))).toEqual(["tasks.md"]);
		expect(await readFile(join(root, "docs/plan/tasks.md"), "utf8")).toBe("Handwritten task notes");
	});
});
