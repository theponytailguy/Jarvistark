import {
	ArrowDown,
	ArrowDownToLine,
	ArrowRight,
	ArrowUpRight,
	BookOpen,
	Check,
	ChevronRight,
	CircleCheck,
	Code2,
	Copy,
	GitBranch,
	Github,
	Layers3,
	ListChecks,
	Menu,
	MessageSquareText,
	Monitor,
	Play,
	Terminal,
	X,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { archive, base, docs, files, hosts, release, repo, version } from "./site.js";
import "./landing.css";

const stages = [
	{
		title: "Describe the idea",
		icon: MessageSquareText,
		description:
			"Start with the problem in your own words. JarviStark asks about the people, rules, and details that shape the build.",
	},
	{
		title: "Review the plan",
		icon: Layers3,
		description:
			"Review the requirements, tasks and test commands in your coding tool, terminal or browser.",
	},
	{
		title: "Build with evidence",
		icon: ListChecks,
		description:
			"Your coding agent builds the task. JarviStark records two test runs and checks that the files still match before completion.",
	},
];
function Brand() {
	return (
		<a href={base} className="js-brand" aria-label="JarviStark home">
			<span className="js-mark" aria-hidden="true">
				<i />
				<i />
				<i />
			</span>
			JarviStark
		</a>
	);
}
export function CopyCode({ value }: { value: string }) {
	const [status, setStatus] = useState("");
	const timer = useRef<ReturnType<typeof setTimeout>>();
	useEffect(() => () => clearTimeout(timer.current), []);
	async function copy() {
		try {
			await navigator.clipboard.writeText(value);
			setStatus("Copied");
		} catch {
			setStatus("Select the command to copy it");
		}
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setStatus(""), 3000);
	}
	return (
		<div className="js-code">
			<pre>
				<code>{value}</code>
			</pre>
			<button type="button" aria-label="Copy command" title="Copy command" onClick={copy}>
				{status === "Copied" ? <Check size={16} /> : <Copy size={16} />}
			</button>
			<output>{status}</output>
		</div>
	);
}
function Demo({ stage }: { stage: number }) {
	return (
		<div className="js-console">
			<div className="js-console-bar">
				<span className="js-lights">
					<i />
					<i />
					<i />
				</span>
				<span>
					<Terminal size={13} /> seed-library / {["intake", "plan", "verification"][stage]}
				</span>
			</div>
			<div className="js-console-content" aria-live="polite">
				{stage === 0 ? (
					<>
						<p>
							<b>❯</b> <strong>$jarvistark:jarvistark</strong>
						</p>
						<p className="js-input">
							“Help volunteers track the seeds we have and the packets people take home.”
						</p>
						<p className="js-console-label">
							<span>◆</span> JarviStark
						</p>
						<p>
							Who can update stock, and should the inventory survive an app restart?
							<span className="js-cursor" />
						</p>
					</>
				) : stage === 1 ? (
					<>
						<p>
							<b>❯</b> jarvistark plan
						</p>
						<p className="js-console-label">
							<span>◆</span> Inventory plan
						</p>
						<p>
							Requirement · Keep packet counts nonnegative.
							<br />
							Design · Save inventory locally as JSON.
							<br />
							Task · Implement deposits and withdrawals.
						</p>
						<p className="js-output">
							<Check size={15} /> Acceptance check attached
						</p>
					</>
				) : (
					<>
						<p>
							<b>❯</b> jarvistark check TSK-001
						</p>
						<p className="js-console-label">
							<span>◆</span> Inventory verification
						</p>
						<p>
							Check stock changes and restart persistence.
							<br />
							Reject invalid counts and corrupt storage.
						</p>
						<p className="js-output">
							<CircleCheck size={15} /> 5 tests passed · development run
						</p>
					</>
				)}
			</div>
		</div>
	);
}
export function Shell({ children }: { children: ReactNode }) {
	const [menu, setMenu] = useState(false);
	return (
		<div className="js-page" id="top">
			<header className="js-nav">
				<div className="js-wrap js-nav-row">
					<Brand />
					<nav
						id="menu"
						aria-label="Main navigation"
						className={menu ? "js-links open" : "js-links"}
						onClick={() => setMenu(false)}
						onKeyDown={(event) => {
							if (event.key === "Escape") setMenu(false);
						}}
					>
						<a href={`${base}#workflow`}>Workflow</a>
						<a href={`${base}agents/`}>Agents &amp; skills</a>
						<a href={`${base}#quickstart`}>Install</a>
						<a href={docs}>
							Docs <ArrowUpRight size={13} />
						</a>
					</nav>
					<div className="js-nav-tools">
						<a className="js-github" href={repo}>
							<Github size={16} /> GitHub <ArrowUpRight size={13} />
						</a>
						<button
							type="button"
							className="js-hamburger"
							aria-expanded={menu}
							aria-controls="menu"
							aria-label="Toggle navigation"
							onClick={() => setMenu(!menu)}
						>
							{menu ? <X /> : <Menu />}
						</button>
					</div>
				</div>
			</header>
			{children}
			<footer className="js-wrap js-footer">
				<Brand />
				<a href={`${base}demo/`}>Try demo</a>
				<a href={release}>Releases</a>
				<a href={`${repo}/blob/main/LICENSE`}>Apache 2.0</a>
				<a href={repo}>
					GitHub <ArrowUpRight size={13} />
				</a>
				<a href="#top">
					Back to top <ArrowDown size={13} style={{ transform: "rotate(180deg)" }} />
				</a>
			</footer>
		</div>
	);
}

export function Landing() {
	const [stage, setStage] = useState(0);
	const [setup, setSetup] = useState(0);
	const host = hosts[setup];
	return (
		<main>
			<section className="js-hero">
				<div className="js-wrap js-hero-inner">
					<div className="js-hero-copy">
						<a href={release} className="js-release">
							<i /> v{version} <span /> 7 AGENTS · 12 SKILLS <ChevronRight size={12} />
						</a>
						<h1>
							Plan the build.
							<br />
							<em>Verify the code.</em>
						</h1>
						<p>
							JarviStark turns an app idea into a spec, tasks and tests for Codex, Claude Code or
							Cursor. Review the plan before your agent edits code. See exactly what passed
							afterward.
						</p>
						<div className="js-buttons">
							<a className="js-primary" href="#quickstart">
								<Terminal size={18} /> Install JarviStark <ArrowRight size={16} />
							</a>
							<a className="js-secondary" href={`${base}demo/`}>
								<Play size={14} /> Try the demo
							</a>
						</div>
					</div>
					<figure className="js-art">
						<div className="js-orbit" />
						<img
							src={`${import.meta.env.BASE_URL}raven.webp`}
							alt="A raven rendered in violet and silver stippling, with a luminous green eye"
							width={1160}
							height={870}
						/>
						<i className="js-cross nw" />
						<i className="js-cross ne" />
						<i className="js-cross sw" />
						<i className="js-cross se" />
					</figure>
				</div>
			</section>
			<div className="js-facts">
				<div className="js-wrap">
					<span>
						<Code2 /> Open source
					</span>
					<span>
						<Monitor /> Runs locally
					</span>
					<span>
						<Terminal /> Codex, Claude Code &amp; Cursor
					</span>
					<span>
						<GitBranch /> Versioned plans
					</span>
				</div>
			</div>
			<section id="workflow" className="js-work js-wrap">
				<div className="js-section-tag">
					<span>{"//"}</span> THE WORKFLOW
				</div>
				<div className="js-section-head">
					<h2>
						From a request to a passing test<span>.</span>
					</h2>
					<a href={`${base}guides/verify-ai-code/`}>
						See a real test case <ArrowUpRight size={15} />
					</a>
				</div>
				<div className="js-flow-grid">
					<div className="js-stages">
						{stages.map(({ title, description, icon: Icon }, index) => (
							<button
								key={title}
								type="button"
								className={stage === index ? "js-stage selected" : "js-stage"}
								aria-pressed={stage === index}
								onClick={() => setStage(index)}
							>
								<span className="js-step-icon">
									<Icon size={20} />
								</span>
								<span>
									<strong>{title}</strong>
									<small hidden={stage !== index}>{description}</small>
								</span>
								<ChevronRight size={17} />
							</button>
						))}
					</div>
					<Demo stage={stage} />
				</div>
			</section>
			<section className="js-install" id="quickstart">
				<div className="js-wrap js-install-inner">
					<div>
						<div className="js-section-tag">
							<span>{"//"}</span> QUICKSTART
						</div>
						<h2>
							Install JarviStark<span>.</span>
						</h2>
						<p>
							Use Node.js 22 or later. Choose your coding tool for setup steps and a prompt you can
							try in a new project.
						</p>
						<div className="js-guide-links">
							{hosts.map((host) => (
								<a className="js-text-link" key={host.path} href={base + host.path}>
									<BookOpen size={15} />
									{host.name} guide <ArrowRight size={14} />
								</a>
							))}
						</div>
					</div>
					<div className="js-setup">
						<fieldset className="js-tabs" aria-label="Choose your coding tool">
							{hosts.map((item, i) => (
								<button
									key={item.name}
									type="button"
									aria-pressed={setup === i}
									onClick={() => setSetup(i)}
								>
									{item.name}
								</button>
							))}
						</fieldset>
						<p>
							<a href={archive(host)}>
								<ArrowDownToLine size={14} /> Download {host.name} v{version}
							</a>
							. Extract the archive, keep hidden files and run from the folder containing{" "}
							<code>{host.folder}</code>.{" "}
							{host.package === "portable" &&
								"Replace the example path with your project directory."}
						</p>
						<CopyCode value={host.install} />
						<p>
							Start a fresh session and use <code>{host.invoke}</code>.{" "}
							<a href={base + host.path}>
								First prompt <ArrowRight size={12} />
							</a>
						</p>
					</div>
				</div>
			</section>
			<section className="js-wrap js-guide-list">
				<div className="js-section-tag">
					<span>{"//"}</span> FIELD GUIDE
				</div>
				<div className="js-section-head">
					<h2>
						See what each agent does<span>.</span>
					</h2>
					<a href={`${base}agents/`}>
						All 7 agents and 12 skills <ArrowRight size={15} />
					</a>
				</div>
				<div className="js-examples">
					{[
						[
							"Architect",
							"Design a CSV import that can resume after a crash without inserting duplicate rows.",
							"architect",
						],
						[
							"Logic improver",
							"Find the smallest sequence of retries that deducts a stock item twice.",
							"logic-improver",
						],
						[
							"Verifier",
							"Reject an invalid withdrawal, then reopen the store to check the saved balance.",
							"verifier",
						],
					].map(([name, description, id]) => (
						<a key={id} href={`${base}agents/#jarvistark-${id}`}>
							<strong>
								{name}
								<ArrowUpRight size={16} />
							</strong>
							<p>{description}</p>
						</a>
					))}
				</div>
			</section>
			<section className="js-wrap js-faq">
				<h2>
					Before you install<span>.</span>
				</h2>
				<div>
					<details>
						<summary>Can I try JarviStark without an account?</summary>
						<p>
							Yes. The <a href={`${base}demo/`}>browser planner</a> uses sample projects and local
							planning rules. It stores the demo in your browser. Use a coding host for model-driven
							implementation and real command runs.
						</p>
					</details>
					<details>
						<summary>What does it cost?</summary>
						<p>
							JarviStark is free and open source under the{" "}
							<a href={`${repo}/blob/main/LICENSE`}>Apache 2.0 license</a>. Your host supplies the
							model and tools. Its normal account requirements and charges still apply.
						</p>
					</details>
					<details>
						<summary>How can I continue in another session?</summary>
						<p>
							Open the same project with its <code>.jarvistark</code> directory intact. Ask the
							agent to read the current status and resume the next approved task. A local journal
							keeps decisions, attempts and test results. Your host’s data settings apply to what
							you share with its model.
						</p>
					</details>
					<details>
						<summary>What does verification cover?</summary>
						<p>
							The verifier reviews the implementation and tests. The runner checks the approved
							commands on the same source files used in development. Coverage depends on the tests
							and the host’s ability to run separate workers.{" "}
							<a href={`${base}guides/verify-ai-code/`}>Walk through the inventory example.</a>
						</p>
					</details>
					<details>
						<summary>How do I check my download?</summary>
						<p>
							Compare the archive’s SHA-256 digest with the{" "}
							<a href={`${files}/SHA256SUMS-${version}.txt`}>published checksums</a>. Follow the{" "}
							<a href={docs}>installation guide</a> for other Agent Skills hosts and upgrade notes.
						</p>
					</details>
				</div>
			</section>
		</main>
	);
}
