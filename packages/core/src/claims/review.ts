import { z } from "zod";
import { TaskId } from "../checks/schema.js";
import { ClaimId } from "./schema.js";

const review = {
	reviewedHead: z.string().min(1),
	by: z.string().trim().min(1),
};

export const HostDecision = z.discriminatedUnion("action", [
	z
		.object({ ...review, action: z.literal("approve-claims"), ids: z.array(ClaimId).min(1) })
		.strict(),
	z.object({ ...review, action: z.literal("approve-tasks"), ids: z.array(TaskId).min(1) }).strict(),
	z
		.object({
			...review,
			action: z.literal("reject-claims"),
			ids: z.array(ClaimId).min(1),
			reason: z.string().trim().min(1),
		})
		.strict(),
	z.object({ ...review, action: z.literal("scope"), answers: z.record(z.boolean()) }).strict(),
]);
