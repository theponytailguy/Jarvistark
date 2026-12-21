import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { JarvistarkGate, PromptKind, createAgentHandoff } from "@jarvistark/core";
import { catalog } from "./catalog.js";
import { prepareReview, recordHostDecision } from "./decisions.js";
import { exportPlanDocuments, validatePlanDocuments } from "./documents.js";
import { installIntegration } from "./install.js";
import { runWorkspaceReview } from "./review.js";
import { LocalRunner } from "./runner.js";
import { FileStorage } from "./storage.js";

export interface CliIO {
	write(value: unknown): void;
	// Only the executable's human-facing terminal supplies this capability.
	confirm(action: string, review: unknown): Promise<boolean>;
	invocation?: string[];
}

const help = `Jarvistark — approved intent to verified implementation
Usage: jarvistark [--workspace DIR] COMMAND [arguments]
  install cursor|codex|generic   Install project skills, agents and bundled runtime
  agents [QUERY]                List or search roles, use cases and outputs
  skills [QUERY]                List or search workflows, owners and examples
                                Both support --format json|text before init
  handoff [TASK_ID] --agent ROLE Produce current context for a cataloged agent
                                --brief FILE supplies a focused assignment
                                --skill NAME selects a planning skill for the planner
                                --mode delivery prepares builder delivery work
  init IDEA_FILE [--profile JSON_FILE] Record immutable input and optional profile
  scope JSON_FILE --by NAME      Review explicit profile capability answers
  clarify JSON_FILE              Record {sessionId, question}
  propose JSON_FILE              Validate a claim proposal
  task JSON_FILE                 Propose a task definition and checks
  revise-task TASK_ID JSON_FILE  Propose a replacement task definition
  review --format json          Return the exact current plan for native chat review
  record-review JSON_FILE        Record a human decision attested by the host
                                Requires host permission and the reviewed ledger head
  review [--build]              Open an optional local browser review
                                --build offers the next task to the waiting host
  begin-build EVENT_ID          Claim a reviewed build request and begin its attempt
  approve ID... --by NAME        Review claims or tasks interactively
  reject CLAIM_ID... --by NAME --reason TEXT
  status                        Show claims, task readiness, and blockers
  plan                          Inspect execution context and requirement coverage
  next                          Return next task with approved context
  prompt TASK_ID [--mode MODE] [--format text|json]
                                Compile task, verification, repair, resume, or delivery
  prompt --mode project         Compile the project execution handoff
  start TASK_ID                 Begin a fresh attempt (also retries failures)
  check TASK_ID                 Run reviewed development checks and get the ledger head
  verify TASK_ID --head HEAD    Rerun checks on the same source after inspecting it
  evidence TASK_ID JSON_FILE    Record explicitly self-reported evidence
  done TASK_ID                  Complete only on the verified source
  validate                      Verify ledger and consistency
  export [--output DIR]          Print journal, or write generated docs under DIR
Use the host's chat and permission controls for native review.
Browser and interactive terminal review are also available.
`;

function commandPrefix(invocation: string[], workspace: string): string {
	const argv = [...invocation, "--workspace", workspace];
	if (process.platform === "win32")
		return `& ${argv.map((arg) => `'${arg.replaceAll("'", "''")}'`).join(" ")}`;
	return argv.map((arg) => `'${arg.replaceAll("'", "'\\''")}'`).join(" ");
}

export async function runCli(rawArgs: string[], io: CliIO): Promise<number> {
	const args = [...rawArgs];
	const option = (name: string) => {
		const index = args.indexOf(name);
		if (index < 0) return undefined;
		const value = args[index + 1];
		if (!value || value.startsWith("--")) throw new Error(`Missing value for ${name}`);
		args.splice(index, 2);
		return value;
	};
	const workspace = resolve(option("--workspace") ?? process.cwd());
	const by = option("--by");
	const reason = option("--reason");
	const mode = option("--mode");
	const format = option("--format");
	const profilePath = option("--profile");
	const output = option("--output");
	const agentRole = option("--agent");
	const skill = option("--skill");
	const briefPath = option("--brief");
	const head = option("--head");
	const buildIndex = args.indexOf("--build");
	const offerBuild = buildIndex >= 0;
	if (offerBuild) args.splice(buildIndex, 1);
	const [command, ...rest] = args;
	if (!command || command === "help" || command === "--help") {
		io.write(help);
		return 0;
	}
	if (rest.some((a) => a.startsWith("--"))) throw new Error("Unknown option");
	if (offerBuild && command !== "review") throw new Error("--build applies to review");
	if (mode && !["prompt", "handoff"].includes(command))
		throw new Error("--mode applies to prompt or handoff");
	if (agentRole && command !== "handoff") throw new Error("--agent applies to handoff");
	if (skill && command !== "handoff") throw new Error("--skill applies to planner handoffs");
	if (briefPath && command !== "handoff") throw new Error("--brief applies to handoff");
	if (head && command !== "verify") throw new Error("--head applies to verify");
	if (format && !["prompt", "review", "agents", "skills"].includes(command))
		throw new Error("--format applies to prompt, review, agents or skills");
	if (format && !["text", "json"].includes(format)) throw new Error("Use --format text or json");
	if (profilePath && command !== "init") throw new Error("--profile applies to init");
	if (output && command !== "export") throw new Error("--output applies to export");
	const arity = (count: number) => {
		if (rest.length !== count) throw new Error(`${command} expects ${count} argument(s)`);
	};
	const json = async (path: string) => JSON.parse(await readFile(resolve(path), "utf8"));
	if (command === "agents" || command === "skills") {
		if (rest.length > 1) throw new Error(`${command} accepts at most one search term`);
		io.write(catalog(command, rest[0], format));
		return 0;
	}
	if (command === "install") {
		arity(1);
		if (rest[0] !== "cursor" && rest[0] !== "codex" && rest[0] !== "generic")
			throw new Error("Use install cursor, install codex or install generic");
		io.write(await installIntegration(workspace, rest[0]));
		return 0;
	}
	const storage = await FileStorage.open(workspace, command === "init");
	if (command === "check" || command === "verify" || command === "done") {
		arity(1);
		if (command === "verify" && !head)
			throw new Error("verify requires --head from the current verifier handoff or status");
		return storage.withExecutionLock(async () => {
			const gate = await JarvistarkGate.create(storage, new LocalRunner(storage.root));
			if (command === "done") {
				io.write(await gate.done(rest[0]));
				return 0;
			}
			const task = head ? await gate.verifyChecks(rest[0], head) : await gate.runChecks(rest[0]);
			io.write({ ...task, ledgerHead: gate.ledgerHead });
			return task.checks.every((c) => c.result?.status === "passed") ? 0 : 1;
		});
	}
	const gate = await JarvistarkGate.create(storage);
	const host = {
		workspace,
		commandPrefix: commandPrefix(io.invocation ?? ["jarvistark"], workspace),
	};
	switch (command) {
		case "handoff":
			if (!agentRole)
				throw new Error("handoff requires --agent ROLE; use agents to inspect available roles");
			if (rest.length > 1) throw new Error("handoff accepts at most one task ID");
			io.write(
				createAgentHandoff(gate, agentRole, rest[0], {
					...host,
					skill,
					kind: mode ? PromptKind.parse(mode) : undefined,
					brief: briefPath ? await readFile(resolve(briefPath), "utf8") : undefined,
				}),
			);
			break;
		case "init":
			arity(1);
			io.write(
				await gate.recordIntake(
					await readFile(resolve(rest[0]), "utf8"),
					undefined,
					profilePath ? await json(profilePath) : undefined,
				),
			);
			break;
		case "scope": {
			arity(1);
			if (!by) throw new Error("scope requires --by NAME");
			const answers = await json(rest[0]);
			if (
				!(await io.confirm("review profile scope", {
					by,
					profile: gate.getIntake()?.profile,
					answers,
				}))
			)
				throw new Error("Scope review cancelled");
			const findings = await gate.recordScope(answers, by);
			io.write({ allowed: findings.length === 0, findings });
			return findings.length ? 1 : 0;
		}
		case "clarify": {
			arity(1);
			const input = await json(rest[0]);
			io.write(await gate.recordClarification(input.sessionId, input.question));
			break;
		}
		case "propose": {
			arity(1);
			const result = await gate.propose(await json(rest[0]));
			io.write(result);
			return result.ok ? 0 : 1;
		}
		case "task":
			arity(1);
			io.write(await gate.proposeTask(await json(rest[0])));
			break;
		case "revise-task":
			arity(2);
			io.write(await gate.proposeTask(await json(rest[1]), rest[0]));
			break;
		case "review": {
			arity(0);
			if (format) {
				if (format !== "json" || offerBuild || by || reason)
					throw new Error("Use review --format json without browser options");
				io.write(prepareReview(gate));
				break;
			}
			if (by || reason) throw new Error("Enter the reviewer and decision in the review window.");
			const template = await readFile(new URL("./workspace-review.html", import.meta.url), "utf8");
			io.write(await runWorkspaceReview(storage, host, offerBuild, template));
			break;
		}
		case "record-review": {
			arity(1);
			if (by || reason)
				throw new Error("Include reviewer and reason in the reviewed decision file");
			const result = await recordHostDecision(gate, await json(rest[0]));
			io.write(result);
			return result.action === "scope" && result.findings.length ? 1 : 0;
		}
		case "begin-build":
			arity(1);
			io.write(await gate.beginBuild(rest[0], host));
			break;
		case "approve": {
			if (!by || !rest.length) throw new Error("approve requires IDs and --by NAME");
			if (new Set(rest).size !== rest.length) throw new Error("Duplicate approval ID");
			const claims = gate.getClaims().filter((c) => rest.includes(c.id));
			const tasks = gate.getTasks().filter((t) => rest.includes(t.id));
			if (claims.length + tasks.length !== rest.length) throw new Error("Unknown approval ID");
			if (claims.length && tasks.length)
				throw new Error("Approve claims first, then review tasks separately");
			if (!(await io.confirm(`approve ${rest.join(" ")}`, { by, claims, tasks })))
				throw new Error("Approval cancelled");
			if (claims.length) io.write(await gate.approve(rest, by));
			if (tasks.length) io.write(await gate.approveTasks(rest, by));
			break;
		}
		case "reject": {
			if (!by || !reason || !rest.length)
				throw new Error("reject requires IDs, --by NAME and --reason TEXT");
			const claims = gate.getClaims().filter((c) => rest.includes(c.id));
			if (!(await io.confirm(`reject ${rest.join(" ")}`, { by, reason, claims })))
				throw new Error("Rejection cancelled");
			io.write(await gate.reject(rest, by, reason));
			break;
		}
		case "status":
			arity(0);
			io.write({
				ledgerHead: gate.ledgerHead,
				intake: gate.getIntake(),
				claims: gate.getClaims(),
				tasks: gate.getTasks(),
			});
			break;
		case "next":
			arity(0);
			io.write(gate.next(host) ?? { next: null, tasks: gate.getTasks() });
			break;
		case "plan": {
			arity(0);
			const plan = gate.getPlan();
			io.write(plan);
			return plan.complete ? 0 : 1;
		}
		case "prompt": {
			arity(mode === "project" ? 0 : 1);
			const prompt =
				mode === "project"
					? gate.compileProjectPrompt(host)
					: gate.compilePrompt(rest[0], {
							...host,
							kind: mode ? PromptKind.parse(mode) : undefined,
						});
			io.write(format === "json" ? prompt : prompt.content);
			return prompt.complete ? 0 : 1;
		}
		case "start":
			arity(1);
			io.write(await gate.startTask(rest[0]));
			break;
		case "evidence":
			arity(2);
			await gate.recordEvidence(rest[0], await json(rest[1]));
			io.write({ recorded: true, attestation: "self-reported" });
			break;
		case "validate": {
			arity(0);
			const consistency = await gate.validate();
			const findings = [...consistency.findings, ...(await validatePlanDocuments(workspace, gate))];
			const result = { valid: findings.every((finding) => finding.severity !== "error"), findings };
			io.write(result);
			return result.valid ? 0 : 1;
		}
		case "export":
			arity(0);
			io.write(
				output
					? await exportPlanDocuments(resolve(output), gate)
					: { schemaVersion: 1, events: gate.getEvents() },
			);
			break;
		default:
			throw new Error(`Unknown command: ${command}`);
	}
	return 0;
}
