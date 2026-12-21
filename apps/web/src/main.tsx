import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { route } from "./routes.js";
import { base } from "./site.js";
import "./index.css";

async function mount() {
	const root = document.getElementById("root");
	if (!root) throw new Error("Missing root");
	// Keep links shared before the standalone demo route was introduced.
	if (new URLSearchParams(window.location.search).get("view") === "planner") {
		window.location.replace(`${base}demo/`);
		return;
	}
	const path =
		root.dataset.route ?? location.pathname.slice(base.length).replace(/index\.html$/, "");
	const content = <StrictMode>{await route(path)}</StrictMode>;
	if (root.hasChildNodes()) hydrateRoot(root, content);
	else createRoot(root).render(content);
}
void mount();
