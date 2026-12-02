import { z } from "zod";

// === Profile ===
// A profile tailors the generic core to a class of projects.
// Gap #5: Profiles are optional — the core works without one.

export const Profile = z
	.object({
		id: z.string().trim().min(1),
		version: z.string().trim().min(1),
		supports: z.array(z.string()),
		declines: z.array(z.string()),
		intake: z.string().optional(),
		rules: z.array(z.string()).default([]),
		scopeQuestions: z
			.array(
				z.object({
					id: z.string().trim().min(1),
					text: z.string().trim().min(1),
					supported: z.boolean(),
				}),
			)
			.default([]),
	})
	.superRefine((profile, context) => {
		if (
			new Set(profile.scopeQuestions.map((question) => question.id)).size !==
			profile.scopeQuestions.length
		)
			context.addIssue({
				code: z.ZodIssueCode.custom,
				path: ["scopeQuestions"],
				message: "Scope question IDs must be unique",
			});
	});
export type Profile = z.infer<typeof Profile>;

export const ScopeAnswers = z.record(z.boolean());
export type ScopeAnswers = z.infer<typeof ScopeAnswers>;

export const ScopeReview = z
	.object({
		answers: ScopeAnswers,
		by: z.string().trim().min(1),
		at: z.string().datetime(),
	})
	.strict();
