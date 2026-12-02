import {
	type Claim,
	type Intake,
	type JarvistarkGate,
	type LedgerEvent,
	type Task,
	renderPlanDocuments,
} from "@jarvistark/core";

export interface ExportedFile {
	path: string;
	content: string;
}

export function generateMarkdownPlan(gate: JarvistarkGate): ExportedFile[] {
	return renderPlanDocuments(gate);
}

export function generateCanonicalLedgerFiles(
	intake: Intake | null,
	_claims: Claim[],
	events: LedgerEvent[],
	_tasks: Task[],
): ExportedFile[] {
	const files: ExportedFile[] = [];

	// .jarvistark/input/original.md
	if (intake) {
		files.push({
			path: ".jarvistark/input/original.md",
			content: intake.originalText,
		});
	}

	// .jarvistark/ledger/events.ndjson
	const ndjson = events.length ? `${events.map((e) => JSON.stringify(e)).join("\n")}\n` : "";
	files.push({
		path: ".jarvistark/ledger/events.ndjson",
		content: ndjson,
	});

	return files;
}

/**
 * Trigger in-browser download of text content as a file.
 */
export function downloadFile(filename: string, content: string, mimeType = "text/plain"): void {
	const blob = new Blob([content], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(url);
}
