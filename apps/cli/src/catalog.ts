import { getAgentCatalog, getSkillCatalog } from "@jarvistark/core";

function select<T extends { name: string }>(items: T[], query?: string) {
	if (!query) return items;
	const needle = query.trim().toLowerCase();
	if (!needle) throw new Error("Supply an agent name, skill name or search term");
	const exact = items.find((item) => item.name === needle || item.name === `jarvistark-${needle}`);
	if (exact) return [exact];
	return items.filter((item) =>
		Object.values(item).flat().join(" ").toLowerCase().includes(needle),
	);
}

/** Catalog commands work before a project exists, including inside extracted packages. */
export function catalog(command: "agents" | "skills", query?: string, format = "json") {
	if (command === "agents") {
		const agents = select(getAgentCatalog(), query);
		if (format === "json") return { schemaVersion: 1, agents };
		return (
			agents
				.map((agent) =>
					[
						agent.name,
						agent.description,
						`Example   ${agent.useCase}`,
						`Skills    ${agent.skills.join(", ")}`,
						`Returns   ${agent.outputs.join(" / ")}`,
					].join("\n"),
				)
				.join("\n\n") || "No matching agents."
		);
	}
	const skills = select(getSkillCatalog(), query);
	if (format === "json") return { schemaVersion: 1, skills };
	return (
		skills
			.map((skill) =>
				[
					skill.name,
					skill.purpose,
					`Example   ${skill.useCase}`,
					`Used by   ${skill.roles.join(", ")}`,
					`Method    ${skill.method}`,
					`Returns   ${skill.output}`,
				].join("\n"),
			)
			.join("\n\n") || "No matching skills."
	);
}
