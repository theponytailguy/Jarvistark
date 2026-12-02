let input = "";
try {
	for await (const chunk of process.stdin) input += chunk;
	const command = JSON.parse(input)?.tool_input?.command;
	if (typeof command !== "string") throw new Error("Expected a shell command string");
	// The CLI review subcommand is emitted as a literal argument by the skills.
	// This host guard requests permission and does not authenticate the reviewer.
	if (/(?:^|[\s"'`;|&()])record-review(?=$|[\s"'`;|&()])/.test(command)) {
		process.stdout.write(
			`${JSON.stringify({
				hookSpecificOutput: {
					hookEventName: "PreToolUse",
					permissionDecision: "ask",
					permissionDecisionReason:
						"Review the exact Jarvistark decision and its ledger head before recording approval. This command records the person's review in the project journal.",
				},
			})}\n`,
		);
	}
} catch {
	process.stderr.write(
		"Jarvistark could not inspect the review command. Retry after checking the hook input.\n",
	);
	process.exitCode = 2;
}
