import { getAgentCatalog, getSkillCatalog } from "@jarvistark/core";
import { ArrowUpRight, Search } from "lucide-react";
import { useState } from "react";
import { base, repo } from "./site.js";

const agents = getAgentCatalog();
const skills = getSkillCatalog();
const source = `${repo}/blob/main/apps/plugin`;

export function Catalog() {
	const [query, setQuery] = useState("");
	const term = query.trim().toLowerCase();
	const matches = (row: object) => Object.values(row).flat().join(" ").toLowerCase().includes(term);
	const roles = agents.filter(matches);
	const methods = skills.filter(matches);
	return (
		<main className="js-wrap js-guide js-catalog">
			<div className="js-section-tag">
				<span>{"//"}</span> JARVISTARK CATALOG
			</div>
			<h1>
				7 agents. 12 skills<span>.</span>
			</h1>
			<p className="js-lede">
				An agent owns an assignment. A skill gives it a procedure and an expected result. Your main
				chat coordinates the work and brings decisions back to you.
			</p>
			<label className="js-search">
				<Search size={19} />
				<input
					aria-label="Search agents and skills"
					type="search"
					placeholder="Try retry, CSV or verification"
					value={query}
					onChange={(event) => setQuery(event.target.value)}
				/>
			</label>
			<output aria-live="polite">
				{roles.length} {roles.length === 1 ? "agent" : "agents"} · {methods.length}{" "}
				{methods.length === 1 ? "skill" : "skills"}
			</output>
			{term && (
				<button className="js-reset" type="button" onClick={() => setQuery("")}>
					Clear search
				</button>
			)}
			{!roles.length && !methods.length && (
				<p>No matches. Try a shorter phrase or a role like “builder”.</p>
			)}
			{roles.length > 0 && (
				<section>
					<h2>Agent roles</h2>
					{roles.map((a) => (
						<article key={a.name} id={a.name}>
							<h3>
								<a href={`#${a.name}`}>{a.name}</a>
							</h3>
							<div>
								<p>{a.description}</p>
								<p>
									<strong>Example</strong> {a.useCase}
								</p>
								<details>
									<summary>Skills and expected results</summary>
									<ul>
										{a.outputs.map((s) => (
											<li key={s}>{s}</li>
										))}
									</ul>
									<div className="js-more">
										{a.skills.map((s) => (
											<a key={s} onClick={() => setQuery("")} href={`#${s}`}>
												{s}
											</a>
										))}
									</div>
								</details>
								<a className="js-text-link" href={`${source}/agents/${a.name}.md`}>
									Read instructions <ArrowUpRight size={14} />
								</a>
							</div>
						</article>
					))}
				</section>
			)}
			{methods.length > 0 && (
				<section>
					<h2>Skills</h2>
					{methods.map((s) => (
						<article key={s.name} id={s.name}>
							<h3>
								<a href={`#${s.name}`}>{s.name}</a>
							</h3>
							<div>
								<p>{s.purpose}</p>
								<p>
									<strong>Example</strong> {s.useCase}
								</p>
								<details>
									<summary>Method and expected result</summary>
									<p>{s.method}</p>
									<p>{s.output}</p>
									<p>Used by {s.roles.join(", ")}.</p>
								</details>
								<a className="js-text-link" href={`${source}/skills/${s.name}/SKILL.md`}>
									Read skill <ArrowUpRight size={14} />
								</a>
							</div>
						</article>
					))}
				</section>
			)}
			<a className="js-primary" href={`${base}#quickstart`}>
				Install JarviStark
			</a>
		</main>
	);
}
