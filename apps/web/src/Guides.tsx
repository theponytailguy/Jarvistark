import { ArrowDownToLine, ArrowRight, ArrowUpRight } from "lucide-react";
import { CopyCode } from "./Landing.js";
import { type Host, archive, base, docs, example, files, hosts, repo, version } from "./site.js";

export function Install({ host }: { host: Host }) {
	return (
		<main className="js-wrap js-guide">
			<div className="js-section-tag">
				<span>{"//"}</span> INSTALLATION · v{version}
			</div>
			<h1>
				{host.title}
				<span>.</span>
			</h1>
			<nav aria-label="Installation guides" className="js-hosts">
				{hosts.map((item) => (
					<a
						key={item.path}
						href={base + item.path}
						aria-current={item === host ? "page" : undefined}
					>
						{item.name}
					</a>
				))}
			</nav>
			<article>
				<h2>1. Download and extract</h2>
				<p>
					Use Node.js 22 or newer with {host.name}. Extract the archive with hidden files intact.
					Open a terminal in the folder that contains <code>{host.folder}</code>.
				</p>
				<div className="js-buttons">
					<a className="js-primary" href={archive(host)}>
						<ArrowDownToLine size={16} /> Download for {host.name}
					</a>
					<a className="js-text-link" href={`${files}/SHA256SUMS-${version}.txt`}>
						SHA-256 checksums <ArrowUpRight size={14} />
					</a>
				</div>
				<h2>
					2.{" "}
					{host.package === "portable" ? "Install the project files" : "Add the local marketplace"}
				</h2>
				<p>{host.step}</p>
				<CopyCode value={host.install} />
				<p>{host.check}</p>
				<h2>3. Try a planning request</h2>
				<p>Paste this into your coding agent’s chat.</p>
				<CopyCode value={`${host.invoke} ${example}`} />
				<p>
					Look for a proposed rule about negative stock, a task to persist inventory and an
					acceptance test for rejected withdrawals. Confirm the rules and review each proposed
					command before asking for implementation.
				</p>
				<h2>{host.name} setup notes</h2>
				<p>{host.tip}</p>
				<p>
					JarviStark keeps project history in <code>.jarvistark</code>. A host with worker support
					can assign implementation and verification to separate sessions. Check commands run with
					your local OS permissions.
				</p>
				<div className="js-more">
					<a href={`${base}guides/verify-ai-code/`}>
						Verify the inventory example <ArrowRight size={15} />
					</a>
					<a href={docs}>
						Full setup reference <ArrowUpRight size={15} />
					</a>
				</div>
			</article>
		</main>
	);
}

export function VerifyGuide() {
	return (
		<main className="js-wrap js-guide">
			<div className="js-section-tag">
				<span>{"//"}</span> WORKED EXAMPLE · SEED INVENTORY
			</div>
			<h1>
				How to verify AI-generated code<span>.</span>
			</h1>
			<article>
				<p className="js-lede">
					A function can throw the right error after it has already saved the wrong balance. Here’s
					how to catch that bug when a coding agent builds an inventory app.
				</p>
				<h2>Write a rule that can fail</h2>
				<p>
					Start with two packets of peas. If a volunteer asks for three, reject the request. The
					balance must still be two in memory and after the app restarts. The{" "}
					<a href={`${repo}/tree/main/fixtures/community-seed-library`}>seed library fixture</a>{" "}
					includes the task contract and tests. Your builder supplies the implementation.
				</p>
				<h2>Inspect what the test actually checks</h2>
				<p>
					Checking only for an exception would miss a corrupted save. This example uses Node’s
					strict assertions with a fresh inventory file and the task’s <code>SeedInventory</code>{" "}
					interface.
				</p>
				<CopyCode
					value={`const stock = new SeedInventory(file);
stock.addVariety("pea", "Peas", 2);
assert.throws(() => stock.withdraw("pea", 3));
assert.equal(stock.list()[0].packets, 2);
assert.equal(new SeedInventory(file).list()[0].packets, 2);`}
				/>
				<h2>Run the reviewed task</h2>
				<p>
					Here <code>jarvistark</code> represents your{" "}
					<a href={`${repo}/blob/main/docs/guided-workflow.md#build-and-run`}>
						bundled CLI invocation
					</a>
					. Use your current task ID in place of <code>TSK-001</code>. Once the builder has
					implemented the approved task in an active attempt, run the development suite. Stop
					editing and generate a verifier handoff.
				</p>
				<CopyCode value={"jarvistark check TSK-001\njarvistark handoff TSK-001 --agent verifier"} />
				<p>
					If the handoff reports <code>return-to-builder</code>, read the failed or missing checks.
					A failed run needs a fresh attempt. Changes to the approved test contract go through
					review.
				</p>
				<h2>Verify the same files</h2>
				<p>
					For <code>inspect-and-verify</code>, have the verifier inspect the implementation and
					assertions first. Replace <code>HEAD</code> with the exact <code>ledgerHead</code> from
					that handoff. Run the second command only after verification passes and the inspection
					finds no unresolved defects.
				</p>
				<CopyCode value={"jarvistark verify TSK-001 --head HEAD\njarvistark done TSK-001"} />
				<p>
					If the source changed, rerun development checks. If the journal changed, request a new
					handoff and inspect it again. A session that stopped after verification can return{" "}
					<code>inspect-and-complete</code>. Reinspect the evidence before recording completion. An{" "}
					<code>audit</code> reviews an already completed task.
				</p>
				<div className="js-more">
					<a href={`${base}agents/#jarvistark-verifier`}>
						Meet the verifier <ArrowRight size={15} />
					</a>
					<a href={`${base}#quickstart`}>
						Install JarviStark <ArrowRight size={15} />
					</a>
				</div>
			</article>
		</main>
	);
}
