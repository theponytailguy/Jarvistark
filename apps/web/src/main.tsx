import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { Landing } from "./Landing.js";
import "./index.css";

const Planner = lazy(() => import("./App.js").then(({ App }) => ({ default: App })));
const showPlanner = new URLSearchParams(window.location.search).get("view") === "planner";
const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Failed to find root element");

ReactDOM.createRoot(rootElement).render(
	<React.StrictMode>
		{showPlanner ? (
			<Suspense fallback={<p>Loading planner…</p>}>
				<Planner />
			</Suspense>
		) : (
			<Landing />
		)}
	</React.StrictMode>,
);
