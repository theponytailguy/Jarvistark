import { mkdtemp, readFile, rm, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { JarvistarkGate } from "@jarvistark/core";
import { afterEach, expect, it } from "vitest";
import { FileStorage } from "../src/storage.js";

const workspaces: string[] = [];
afterEach(async () => {
	await Promise.all(workspaces.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function workspace() {
	const dir = await mkdtemp(join(tmpdir(), "jarvistark-storage-"));
	workspaces.push(dir);
	return dir;
}

it("requires explicit initialization and preserves the winning concurrent intake", async () => {
	const dir = await workspace();
	const storage = await FileStorage.open(dir, true);
	await expect(FileStorage.open(dir)).rejects.toThrow("Missing workspace ledger");
	const first = await JarvistarkGate.create(storage);
	const second = await JarvistarkGate.create(await FileStorage.open(dir, true));
	await first.recordIntake("Original idea");
	const journal = join(dir, ".jarvistark/ledger/events.ndjson");
	const before = await readFile(journal, "utf8");
	await expect(second.recordIntake("Competing idea")).rejects.toThrow("Workspace changed");
	expect(await readFile(journal, "utf8")).toBe(before);
	const retried = await JarvistarkGate.create(await FileStorage.open(dir, true));
	await expect(retried.recordIntake("Replacement idea")).rejects.toThrow();
	expect(await readFile(journal, "utf8")).toBe(before);
});

it("rejects a truncated or removed committed journal through existing and reopened storage", async () => {
	const dir = await workspace();
	const storage = await FileStorage.open(dir, true);
	const gate = await JarvistarkGate.create(storage);
	await gate.recordIntake("Original idea");
	const journal = join(dir, ".jarvistark/ledger/events.ndjson");
	await writeFile(journal, "");
	await expect(storage.readEvents()).rejects.toThrow("journal is empty");
	await expect(FileStorage.open(dir)).rejects.toThrow("journal is empty");
	await expect(JarvistarkGate.create(await FileStorage.open(dir, true))).rejects.toThrow(
		"journal is empty",
	);
	await unlink(journal);
	await expect(storage.readEvents()).rejects.toThrow("Missing workspace ledger");
	await expect(FileStorage.open(dir)).rejects.toThrow("Missing workspace ledger");
});
