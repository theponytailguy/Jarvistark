import { Profile, type ScopeAnswers, assessProfile } from "@jarvistark/core";
import { AlertTriangle, ArrowRight, CheckCircle, Flame, Sparkles } from "lucide-react";
import type React from "react";
import { useState } from "react";
import profileData from "../../../../profiles/accounts-database/profile.json";
import { PRESETS } from "../services/presets.js";

interface IntakeTabProps {
	onSubmitIdea: (
		text: string,
		profileId: string,
		scopeAnswers: ScopeAnswers,
		presetId?: string,
	) => Promise<void>;
	existingText?: string;
}

export const IntakeTab: React.FC<IntakeTabProps> = ({ onSubmitIdea, existingText = "" }) => {
	const [text, setText] = useState(existingText);
	const [selectedProfile, setSelectedProfile] = useState("generic");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [scopeAnswers, setScopeAnswers] = useState<ScopeAnswers>({});
	const [selectedPreset, setSelectedPreset] = useState<string>();

	const profile = selectedProfile === "accounts-database" ? Profile.parse(profileData) : undefined;
	const findings = profile ? assessProfile(profile, scopeAnswers) : [];

	const handlePresetClick = (presetId: string) => {
		const preset = PRESETS.find((p) => p.id === presetId);
		if (preset) {
			setText(preset.originalText);
			setSelectedPreset(preset.id);
			setSelectedProfile(preset.profileId === "accounts-database" ? preset.profileId : "generic");
			setScopeAnswers({});
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!text.trim() || isSubmitting || findings.length) return;
		setIsSubmitting(true);
		try {
			await onSubmitIdea(text, selectedProfile, scopeAnswers, selectedPreset);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
			{/* Intro Hero */}
			<div className="text-center space-y-3">
				<div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
					<Sparkles className="w-3.5 h-3.5" />
					<span>Interactive planner demo</span>
				</div>
				<h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
					Plan your first app
				</h1>
				<p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
					Choose an example or describe your idea. Try a guided interview, review requirements and
					explore tasks. This demo uses local rules and browser storage. Use sample data and keep
					secrets out. To build code and run checks,{" "}
					<a className="underline text-emerald-300" href={`${import.meta.env.BASE_URL}#quickstart`}>
						install JarviStark
					</a>
					.
				</p>
			</div>

			<noscript>
				Enable JavaScript to use the interactive planner, or read the{" "}
				<a className="underline" href={`${import.meta.env.BASE_URL}guides/verify-ai-code/`}>
					worked example
				</a>
				.
			</noscript>

			{/* Presets Cards */}
			<div className="space-y-3">
				<div className="flex items-center justify-between text-xs text-slate-400">
					<span className="font-semibold uppercase tracking-wider text-slate-300">
						Sample projects
					</span>
					<span>Select to fill the form</span>
				</div>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
					{PRESETS.map((preset) => (
						<button
							key={preset.id}
							type="button"
							onClick={() => handlePresetClick(preset.id)}
							className="text-left p-4 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-emerald-500/40 hover:bg-slate-900 transition-all group"
						>
							<div className="flex flex-wrap gap-1 items-center justify-between">
								<h3 className="font-semibold text-sm text-slate-200 group-hover:text-emerald-300 flex items-center gap-1.5">
									<Flame className="w-3.5 h-3.5 text-emerald-400" />
									{preset.title}
								</h3>
								<span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
									{preset.profileId ?? "generic"}
								</span>
							</div>
							<p className="text-xs text-slate-400 mt-1 line-clamp-2">{preset.subtitle}</p>
						</button>
					))}
				</div>
			</div>

			{/* Intake Input Form */}
			<form
				onSubmit={handleSubmit}
				className="space-y-6 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-6"
			>
				<div className="space-y-2">
					<label htmlFor="idea-input" className="block text-sm font-semibold text-slate-200">
						What do you want to build?
					</label>
					<textarea
						id="idea-input"
						rows={5}
						value={text}
						onChange={(e) => {
							setText(e.target.value);
							setSelectedPreset(undefined);
						}}
						placeholder="Example: A shared seed inventory where volunteers record deposits and withdrawals."
						className="w-full rounded-xl bg-slate-950 border border-slate-800 p-4 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all font-mono"
					/>
				</div>

				{/* Profile selection & boundary detection */}
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
					<div>
						<label
							htmlFor="profile-select"
							className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider"
						>
							Project profile
						</label>
						<select
							id="profile-select"
							value={selectedProfile}
							onChange={(e) => setSelectedProfile(e.target.value)}
							className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
						>
							<option value="accounts-database">Accounts and database</option>
							<option value="generic">General app</option>
						</select>
					</div>

					{/* Boundary check status */}
					<div>
						<span className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
							Scope check
						</span>
						{findings.length === 0 ? (
							<div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-900 text-emerald-400 text-xs">
								<CheckCircle className="w-4 h-4 shrink-0" />
								<span>
									{profile
										? "Declared scope fits this profile"
										: "Generic planning uses reviewed claims to define scope"}
								</span>
							</div>
						) : (
							<div className="space-y-1 p-2.5 rounded-lg bg-amber-950/40 border border-amber-900 text-amber-300 text-xs">
								<div className="flex items-center gap-1.5 font-semibold text-amber-400">
									<AlertTriangle className="w-3.5 h-3.5 shrink-0" />
									<span>Scope review required</span>
								</div>
								<ul className="list-disc pl-5 space-y-0.5 text-[11px] text-amber-200/80">
									{findings.map((finding) => (
										<li key={finding.path}>{finding.message}</li>
									))}
								</ul>
							</div>
						)}
					</div>
				</div>
				{profile && (
					<fieldset className="space-y-4">
						<legend className="text-sm font-semibold text-slate-200">
							First version capabilities
						</legend>
						{profile.scopeQuestions.map((question) => (
							<label
								key={question.id}
								className="flex items-center justify-between gap-4 text-sm text-slate-300"
							>
								<span>{question.text}</span>
								<select
									aria-label={question.text}
									required
									value={
										scopeAnswers[question.id] === undefined ? "" : String(scopeAnswers[question.id])
									}
									onChange={(event) =>
										setScopeAnswers((previous) => ({
											...previous,
											[question.id]: event.target.value === "true",
										}))
									}
									className="bg-slate-950 rounded-lg border border-slate-700 p-2"
								>
									<option value="" disabled>
										Choose
									</option>
									<option value="false">No</option>
									<option value="true">Yes</option>
								</select>
							</label>
						))}
					</fieldset>
				)}

				<div className="flex justify-end pt-2">
					<button
						type="submit"
						disabled={!text.trim() || isSubmitting || findings.length > 0}
						className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-950 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-500/20"
					>
						<span>{isSubmitting ? "Processing..." : "Start planning"}</span>
						<ArrowRight className="w-4 h-4" />
					</button>
				</div>
			</form>
		</div>
	);
};
