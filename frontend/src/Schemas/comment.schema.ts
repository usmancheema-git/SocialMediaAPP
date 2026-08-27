import { z } from "zod";

export const COMMENT_MAX_LENGTH = 500;

export const commentSchema = z.object({
  comment: z
    .string()
    .trim()
    .min(1, "Write a comment first")
    .max(COMMENT_MAX_LENGTH, `Keep it under ${COMMENT_MAX_LENGTH} characters`),
});

export type CommentFormData = z.infer<typeof commentSchema>;
