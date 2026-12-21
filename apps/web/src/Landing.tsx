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
import { useEffect, useRef, useState } from "react";
import { version } from "../../plugin/.codex-plugin/plugin.json";
import "./landing.css";

const repo = "https://github.com/theponytailguy/Jarvistark";
const docs = `${repo}/blob/main/apps/plugin/README.md`;
const archive = `${repo}/raw/refs/heads/main/releases/jarvistark-codex-${version}.tar.gz`;
const install =
	"codex plugin marketplace add ./jarvistark-codex\ncodex plugin add jarvistark@jarvistark-local";
const invoke = "$jarvistark:jarvistark Help me build a community seed library.";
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
		<a href="#top" className="js-brand" aria-label="JarviStark home">
			<span className="js-mark" aria-hidden="true">
				<i />
				<i />
				<i />
			</span>
			JarviStark
		</a>
	);
}
function CopyCode({ value }: { value: string }) {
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
			<pre>{value}</pre>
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
							<b>❯</b> <strong>$jarvistark</strong>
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
							<CircleCheck size={15} /> 5 tests passed · evidence recorded
						</p>
					</>
				)}
			</div>
		</div>
	);
}
export function Landing() {
	const [stage, setStage] = useState(0);
	const [menu, setMenu] = useState(false);
	const [setup, setSetup] = useState(0);
	return (
		<div className="js-page" id="top">
			<header className="js-nav">
				<div className="js-wrap js-nav-row">
					<Brand />
					<nav
						aria-label="Main navigation"
						className={menu ? "js-links open" : "js-links"}
						onClick={() => setMenu(false)}
						onKeyDown={(event) => {
							if (event.key === "Escape") setMenu(false);
						}}
					>
						<a href="#workflow">How it works</a>
						<a href="#quickstart">Quickstart</a>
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
							aria-label="Toggle navigation"
							onClick={() => setMenu(!menu)}
						>
							{menu ? <X /> : <Menu />}
						</button>
					</div>
				</div>
			</header>
			<main>
				<section className="js-hero">
					<div className="js-wrap js-hero-inner">
						<div className="js-hero-copy">
							<a href={`${repo}/tree/main/releases`} className="js-release">
								<i /> v{version} <span /> 7 AGENTS · 12 SKILLS <ChevronRight size={12} />
							</a>
							<h1>
								Big ideas.
								<br />
								<em>Executable plans.</em>
							</h1>
							<p>
								Turn a rough app idea into a plan your coding agent can build. Review the decisions,
								approve the tasks, and see the checks that prove it works.
							</p>
							<div className="js-buttons">
								<a className="js-primary" href="#quickstart">
									<Terminal size={18} /> Get started <ArrowRight size={16} />
								</a>
								<a className="js-secondary" href="#workflow">
									<Play size={14} /> See how it works
								</a>
							</div>
						</div>
						<figure className="js-art">
							<div className="js-orbit" />
							<img
								src={`${import.meta.env.BASE_URL}raven.webp`}
								alt="A raven rendered in violet and silver stippling, with a luminous green eye"
								fetchPriority="high"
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
							From intent to implementation<span>.</span>
						</h2>
						<a href="?view=planner">
							Explore the demo <ArrowUpRight size={15} />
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
										{stage === index && <small>{description}</small>}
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
								Bring your first idea<span>.</span>
							</h2>
							<p>
								Use Node.js 22 or later. For Claude Code, Cursor and other hosts, see the
								installation guide.
							</p>
							<a className="js-text-link" href={docs}>
								<BookOpen size={16} /> Installation guide <ArrowUpRight size={14} />
							</a>
						</div>
						<div className="js-setup">
							<div className="js-tabs">
								{["Install the plugin", "Start a project"].map((label, i) => (
									<button
										key={label}
										type="button"
										aria-pressed={setup === i}
										onClick={() => setSetup(i)}
									>
										{label}
									</button>
								))}
							</div>
							{setup === 0 ? (
								<>
									<p>
										<a href={archive}>
											<ArrowDownToLine size={14} /> Download Codex v{version}
										</a>
										, extract it, and run these commands from its parent directory.
									</p>
									<CopyCode value={install} />
								</>
							) : (
								<>
									<p>
										Open your app workspace in a new Codex chat. Try this prompt or describe your
										own idea.
									</p>
									<CopyCode value={invoke} />
								</>
							)}
						</div>
					</div>
				</section>
			</main>
			<footer className="js-wrap js-footer">
				<Brand />
				<span>Apache License 2.0</span>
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
