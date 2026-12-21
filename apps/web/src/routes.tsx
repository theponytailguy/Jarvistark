import { Landing, Shell } from "./Landing.js";
import { base, hosts } from "./site.js";

export async function route(path: string) {
	if (path === "demo/") {
		const { App } = await import("./App.js");
		return <App />;
	}
	if (path === "agents/") {
		const { Catalog } = await import("./Catalog.js");
		return (
			<Shell>
				<Catalog />
			</Shell>
		);
	}
	if (path === "")
		return (
			<Shell>
				<Landing />
			</Shell>
		);
	const { Install, VerifyGuide } = await import("./Guides.js");
	if (path === "guides/verify-ai-code/")
		return (
			<Shell>
				<VerifyGuide />
			</Shell>
		);
	const host = hosts.find((item) => item.path === path);
	if (host)
		return (
			<Shell>
				<Install host={host} />
			</Shell>
		);
	return (
		<Shell>
			<main className="js-wrap js-guide">
				<h1>
					Page not found<span>.</span>
				</h1>
				<a className="js-primary" href={base}>
					Back to JarviStark
				</a>
			</main>
		</Shell>
	);
}
