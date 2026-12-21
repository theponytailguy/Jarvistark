import { renderToString } from "react-dom/server";
import { route } from "./routes.js";

export { pages, repo, release, version } from "./site.js";

export async function render(path: string) {
	return renderToString(await route(path));
}
