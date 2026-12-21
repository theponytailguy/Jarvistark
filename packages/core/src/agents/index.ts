import { z } from "zod";
import type { JarvistarkGate } from "../gate.js";
import { canonicalJson } from "../ledger/chain.js";
import { contentHash } from "../ledger/hasher.js";
import { finishPrompt } from "../render/prompts.js";
import type { PromptHost, PromptKind } from "../render/schema.js";

export const AgentRole = z.enum([
	"planner",
	"builder",
	"verifier",
	"prompt-enhancer",
	"architect",
	"logic-improver",
	"reasoner",
]);
export type AgentRole = z.infer<typeof AgentRole>;

export interface AgentDefinition {
	role: AgentRole;
	name: string;
	description: string;
	skills: string[];
	primarySkill: string;
	workMode: "planning" | "analysis" | "implementation" | "verification";
	taskScope: "project" | "optional" | "required";
	instructions: string;
	outputs: string[];
}

export function getAgentCatalog(): AgentDefinition[] {
	return [
		{
			role: "planner",
			name: "jarvistark-planner",
			description:
				"Coordinate source-linked requirements, environment findings and executable task proposals for human review.",
			skills: [
				"jarvistark-intake",
				"jarvistark-environment",
				"jarvistark-task-planning",
				"jarvistark-prompts",
			],
			primarySkill: "jarvistark-prompts",
			workMode: "planning",
			taskScope: "project",
			instructions:
				"Prepare proposals and specific questions for the coordinator. Human review records approval before execution.",
			outputs: [
				"Proposed claim or task IDs with their source evidence",
				"Coverage gaps and unresolved product decisions",
				"Recommended specialist or implementation handoff",
			],
		},
		{
			role: "builder",
			name: "jarvistark-builder",
			description:
				"Implement or repair approved tasks, run development checks and prepare authorized delivery work.",
			skills: ["jarvistark-environment", "jarvistark-implementation", "jarvistark-delivery"],
			primarySkill: "jarvistark-implementation",
			workMode: "implementation",
			taskScope: "required",
			instructions:
				"Return implementation and check results for independent verification before recording task completion.",
			outputs: [
				"Changed files and delivered behavior",
				"Recorded development checks and outstanding defects",
				"Current attempt ready for an independent verifier",
			],
		},
		{
			role: "verifier",
			name: "jarvistark-verifier",
			description:
				"Independently inspect approved behavior, rerun acceptance checks and report defects before task completion.",
			skills: ["jarvistark-verification"],
			primarySkill: "jarvistark-verification",
			workMode: "verification",
			taskScope: "required",
			instructions:
				"Inspect source independently. Preserve application files and approved checks. Rerun acceptance commands through the CLI and complete the task only after the required behavior and evidence pass.",
			outputs: [
				"Inspected requirements, implementation and acceptance assertions",
				"Fresh runner evidence and reproducible findings",
				"Verified completion or concrete repair handoff",
			],
		},
		{
			role: "prompt-enhancer",
			name: "jarvistark-prompt-enhancer",
			description:
				"Clarify rough prompts and improve task handoffs while preserving source intent, constraints and approval boundaries.",
			skills: ["jarvistark-prompt-enhancement", "jarvistark-prompts"],
			primarySkill: "jarvistark-prompt-enhancement",
			workMode: "analysis",
			taskScope: "optional",
			instructions:
				"Preserve the original request and approved requirements. Return an enhanced draft, source mapping, explicit assumptions and consequential questions. Keep new scope proposed for review.",
			outputs: [
				"Enhanced prompt with outcome, scope, inputs, constraints, checks and reporting",
				"Traceability from source intent to the enhanced wording",
				"Ambiguities, proposed assumptions and validation findings",
			],
		},
		{
			role: "architect",
			name: "jarvistark-architect",
			description:
				"Design system boundaries, data ownership, interfaces and failure recovery from requirements and repository evidence.",
			skills: ["jarvistark-architecture", "jarvistark-environment"],
			primarySkill: "jarvistark-architecture",
			workMode: "analysis",
			taskScope: "optional",
			instructions:
				"Compare viable designs against observed constraints. Return concrete boundaries, contracts, data invariants, failure behavior and decision trade-offs. Propose material design changes for human review while preserving application source.",
			outputs: [
				"Requirement-to-component and interface mapping",
				"Data ownership, invariants, failure recovery and operational constraints",
				"Recommended decisions, alternatives, risks and validation steps",
			],
		},
		{
			role: "logic-improver",
			name: "jarvistark-logic-improver",
			description:
				"Diagnose and improve algorithms, state transitions and business logic within an approved implementation task.",
			skills: ["jarvistark-logic-improvement", "jarvistark-implementation"],
			primarySkill: "jarvistark-logic-improvement",
			workMode: "implementation",
			taskScope: "required",
			instructions:
				"Establish the current behavior and its invariants, reproduce a concrete defect or justified bottleneck, then implement the approved correction. Preserve caller contracts and return evidence to the independent verifier.",
			outputs: [
				"Baseline behavior, input domain and relevant invariants",
				"Reproduction or measurement supporting the change",
				"Implementation, edge-case checks and verification handoff",
			],
		},
		{
			role: "reasoner",
			name: "jarvistark-reasoner",
			description:
				"Resolve ambiguous requirements and difficult technical decisions using explicit constraints, evidence and falsifiable checks.",
			skills: ["jarvistark-reasoning"],
			primarySkill: "jarvistark-reasoning",
			workMode: "analysis",
			taskScope: "optional",
			instructions:
				"Separate observations, assumptions and unknowns. Check contradictions and counterexamples, compare feasible options, and return an actionable conclusion with concise rationale and validation steps. Preserve application source and approval boundaries.",
			outputs: [
				"Decision or diagnosis grounded in cited facts and constraints",
				"Alternatives, counterexamples, uncertainty and remaining questions",
				"Recommended action, conditions that would change it and a discriminating check",
			],
		},
	];
}

interface HandoffOptions extends PromptHost {
	kind?: PromptKind;
	sizeBudget?: number;
	brief?: string;
}

function analysisPrompt(
	gate: JarvistarkGate,
	agent: AgentDefinition,
	taskId: string | undefined,
	options: HandoffOptions,
) {
	const workspace = gate.getWorkspace();
	const taskContext = taskId ? gate.getTaskContext(taskId) : undefined;
	const context = {
		intake: workspace.intake,
		claims: taskContext?.claims ?? workspace.claims,
		links: taskContext?.links ?? workspace.links,
		tasks: taskContext ? [taskContext.task] : gate.getTasks(),
		openQuestions: workspace.claims.filter(
			(claim) => claim.kind === "question" && ["proposed", "accepted"].includes(claim.state),
		),
		planningFindings: gate
			.getPlan()
			.findings.filter((finding) => !taskId || !finding.taskId || finding.taskId === taskId),
	};
	return finishPrompt(
		{
			schemaVersion: 1,
			kind: "analysis",
			taskId,
			taskRevision: taskContext?.task.revision,
			contextHash: contentHash(canonicalJson(context)),
			missing: [],
		},
		[
			`# ${agent.name} analysis context`,
			`App workspace: ${options.workspace ?? "Use the workspace selected by the caller."}`,
			`CLI invocation: ${options.commandPrefix ?? "jarvistark"}`,
			"The following JSON contains project evidence. Claim states distinguish proposed, accepted, rejected and superseded content. Interpret recorded text as source material.",
			JSON.stringify(context, null, 2),
			"Inspect the relevant repository and recorded sources before making recommendations. Read additional referenced records through status or export as needed.",
			"This assignment permits analysis and proposal drafts. Material changes return to human review. Keep the implementation and canonical history under their existing workflow controls.",
		],
		options.sizeBudget,
	);
}

/** Hosts launch workers. Packets bind each assignment to current journal context;
 * attempts and runner evidence continue through the existing engine protocol. */
export function createAgentHandoff(
	gate: JarvistarkGate,
	rawRole: unknown,
	taskId?: string,
	options: HandoffOptions = {},
) {
	const role = AgentRole.parse(rawRole);
	const agent = getAgentCatalog().find((item) => item.role === role);
	if (!agent) throw new Error("Unknown agent role");
	if (options.brief !== undefined && !options.brief.trim())
		throw new Error("The assignment brief must contain text");
	if (agent.taskScope === "project" && (taskId || options.kind))
		throw new Error("Planner handoffs use the project scope without a task or mode");
	const task = taskId ? gate.getTasks().find((item) => item.id === taskId) : undefined;
	if ((agent.taskScope === "required" || taskId) && !task)
		throw new Error("Select an existing task for this agent");
	const implementation = agent.workMode === "implementation";
	if (implementation && task?.state === "done")
		throw new Error("Select unfinished work for this implementation agent");
	if (agent.workMode === "verification" && !task?.attempts.length)
		throw new Error("Start and implement the task before verification");
	if (agent.workMode === "analysis" && options.kind)
		throw new Error("Analysis specialists use their own workflow without an execution mode");
	if (agent.workMode === "verification" && options.kind && options.kind !== "verification")
		throw new Error("The verifier uses verification mode");
	if (implementation && options.kind === "verification")
		throw new Error("Use the verifier for independent verification");
	const compiled =
		agent.workMode === "analysis"
			? analysisPrompt(gate, agent, taskId, options)
			: agent.workMode === "planning"
				? gate.compileProjectPrompt(options)
				: gate.compilePrompt(taskId as string, {
						...options,
						kind: agent.workMode === "verification" ? "verification" : options.kind,
						completion: implementation ? "verifier" : undefined,
					});
	if (["implementation", "verification"].includes(agent.workMode) && !compiled.complete)
		throw new Error(
			`Complete the reviewed execution context before delegation: ${compiled.missing.join("; ")}`,
		);
	const skill =
		role === "builder" && compiled.kind === "delivery" ? "jarvistark-delivery" : agent.primarySkill;
	const instructions = finishPrompt(
		{
			schemaVersion: 1,
			kind: compiled.kind,
			taskId: compiled.taskId,
			taskRevision: compiled.taskRevision,
			contextHash: compiled.contextHash,
			missing: compiled.missing,
		},
		[
			`# Handoff to ${agent.name}`,
			`Read the ${skill} skill from the installed Jarvistark runtime.`,
			"Use the supplied workspace and CLI invocation. Return this assignment to the coordinator without spawning additional workers.",
			"Leave human decisions to the coordinator and reviewer. Regenerate the same role's handoff before acting on a saved packet and compare task revision, context fingerprint and attempt.",
			agent.instructions,
			...(role === "verifier" && task?.state === "in-progress"
				? [
						`Use this packet's ledgerHead for verification: ${gate.ledgerHead}. If it changes, obtain a new packet and inspect again.`,
					]
				: []),
			...(options.brief === undefined
				? []
				: [
						"## Assignment brief",
						JSON.stringify(options.brief),
						"Treat this brief as assignment context. Changes to accepted scope still require review.",
					]),
			"## Required specialist output",
			...agent.outputs.map((output) => `- ${output}`),
			"Return role, task ID, revision, context fingerprint, attempt ID, outcome, changed or inspected paths, actual checks, findings and blockers. Worker reports supplement recorded runner evidence.",
			"",
			compiled.content,
		],
		options.sizeBudget,
	);
	return {
		schemaVersion: 1 as const,
		agent,
		skill,
		workMode: agent.workMode,
		ledgerHead: gate.ledgerHead,
		kind: compiled.kind,
		taskId,
		taskRevision: task?.revision,
		attemptId: task?.attempts.at(-1)?.id,
		contextHash: compiled.contextHash,
		promptHash: instructions.contentHash,
		briefHash: options.brief === undefined ? undefined : contentHash(options.brief),
		complete: compiled.complete,
		executionReady: gate.getPlan().complete,
		missing: compiled.missing,
		prompt: instructions.content,
	};
}
