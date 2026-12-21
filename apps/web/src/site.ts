import { version } from "../../plugin/.codex-plugin/plugin.json";

export { version };
export const base = import.meta.env.BASE_URL;
export const repo = "https://github.com/theponytailguy/Jarvistark";
export const docs = `${repo}/blob/main/apps/plugin/README.md`;
export const release = `${repo}/releases/tag/v${version}`;
export const files = `${repo}/releases/download/v${version}`;
export const example =
	"Plan a seed library. Volunteers can receive or withdraw seeds. Keep stock after a restart and reject withdrawals above the balance. Show me the plan before editing files.";

export const hosts = [
	{
		name: "Codex",
		path: "install/codex/",
		package: "codex",
		folder: "jarvistark-codex",
		title: "Install the JarviStark plugin for Codex",
		description:
			"Add the local Codex marketplace, enable JarviStark, and start a spec-driven coding session with a reviewable plan and acceptance tests.",
		install:
			"codex plugin marketplace add ./jarvistark-codex\ncodex plugin add jarvistark@jarvistark-local",
		invoke: "$jarvistark:jarvistark",
		step: "Register the extracted directory as a local marketplace. Keep it in a stable location so Codex can find it.",
		check:
			"Run codex plugin list and look for jarvistark@jarvistark-local. Start a new Codex session in your app and open the skill picker.",
		tip: "For native project roles, use the portable installer with install codex. It adds .codex/agents and .agents/skills to the project. The marketplace already includes role instructions for hosts with a worker tool.",
	},
	{
		name: "Claude Code",
		path: "install/claude-code/",
		package: "claude",
		folder: "jarvistark-claude",
		title: "Install the JarviStark plugin for Claude Code",
		description:
			"Register the JarviStark marketplace in Claude Code, check the review permission hook, and try your first slash command for app planning.",
		install:
			"claude plugin marketplace add ./jarvistark-claude\nclaude plugin install jarvistark@jarvistark-local",
		invoke: "/jarvistark:jarvistark",
		step: "Use Claude Code 2.1.295 or later for the command permission hook. Keep the marketplace in a stable location.",
		check:
			"Run claude plugin list and confirm JarviStark is enabled. Open a fresh session in your app. The plugin registers seven roles and the entry slash command.",
		tip: "When Claude Code asks to record a review, compare the exact decision with the plan in the conversation. Keep record-review outside automatic allow rules so you can review changes to scope.",
	},
	{
		name: "Cursor",
		path: "install/cursor/",
		package: "portable",
		folder: "jarvistark",
		title: "Set up JarviStark agents and skills in Cursor",
		description:
			"Add seven agent roles and twelve skills to a Cursor project with the portable installer. Check the installed files and try the planning workflow.",
		install: 'node ./jarvistark/bin/jarvistark.mjs --workspace "/path/to/your/app" install cursor',
		invoke: "/jarvistark",
		step: "Replace /path/to/your/app with the existing project directory you open in Cursor. The installer writes project files only in that target.",
		check:
			"Check for .cursor/agents, .cursor/skills, .cursor/rules/jarvistark.mdc and .jarvistark-tools. Reload the project, then ask Cursor to use JarviStark or select the entry skill.",
		tip: "Repeating an identical install is safe. If the installer reports a file conflict, inspect your existing integration and preserve local changes before upgrading. Keep your .jarvistark journal.",
	},
] as const;

export type Host = (typeof hosts)[number];
export function archive(host: Host) {
	return `${files}/jarvistark-${host.package}-${version}.tar.gz`;
}

export const pages = [
	{
		path: "",
		title: "JarviStark | Spec-driven development for AI coding agents",
		description:
			"Turn app ideas into specs, tasks and repeatable tests in Codex, Claude Code or Cursor. Try the free JarviStark planner or install the open-source plugin.",
	},
	{
		path: "agents/",
		title: "AI coding agents and skills | JarviStark catalog",
		description:
			"Search seven agent roles and twelve skills by task. See examples for planning, prompt improvement, system design, debugging and code verification.",
	},
	{
		path: "guides/verify-ai-code/",
		title: "How to verify AI-generated code with JarviStark",
		description:
			"Follow one inventory bug from requirement to regression test. Inspect the builder’s checks, rerun them on the same files and handle a failed verification.",
	},
	{
		path: "demo/",
		title: "Interactive app planning demo | JarviStark",
		description:
			"Try spec-driven planning in your browser. Start with a sample project, review requirements and explore implementation tasks without installing a plugin.",
	},
	...hosts,
];
