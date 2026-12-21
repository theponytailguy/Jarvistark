/**
 * A reviewed check is a program and literal arguments. Keep proposal validation
 * and execution on the same grammar. Never expand variables or invoke a shell.
 */
export function checkArguments(command: string): [string, ...string[]] {
	const args: string[] = [];
	let word = "";
	let quote = "";
	let started = false;
	const invalid = () =>
		new Error(
			"Use one direct executable per check with literal arguments. Put complex checks in a reviewed test file.",
		);
	if (command.length > 8192) throw invalid();
	for (let i = 0; i < command.length; i++) {
		const c = command[i];
		if (c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127) throw invalid();
		if (quote) {
			if (c === quote) quote = "";
			else if (quote === '"' && c === "\\" && ['"', "\\"].includes(command[i + 1]))
				word += command[++i];
			else word += c;
		} else if (c === " ") {
			if (started) args.push(word);
			word = "";
			started = false;
		} else {
			started = true;
			if (c === '"' || c === "'") quote = c;
			else if (c === "\\" && [" ", '"', "'", "\\"].includes(command[i + 1])) word += command[++i];
			else if (";&|<>$`()*?{}[]~#".includes(c)) throw invalid();
			else word += c;
		}
	}
	if (quote) throw invalid();
	if (started) args.push(word);
	const [program, ...rest] = args;
	if (!program || program.startsWith("-") || program.includes("=")) throw invalid();
	const name = program.split(/[\\/]/).at(-1) ?? "";
	if (/^(?:(?:sh|bash|zsh|ksh|dash|fish|cmd|pwsh|powershell)(?:\.exe)?|.*\.(bat|cmd))$/i.test(name))
		throw invalid();
	return [program, ...rest];
}
