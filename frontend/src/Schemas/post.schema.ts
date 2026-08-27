import { z } from "zod";

/**
 * Post form schemas.
 *
 * Lives in `Schemas/` (capital S) alongside `auth.schema.ts` rather than the
 * lowercase `schemas/` in AGENTS.md §5: the untouched auth forms import
 * `../../Schemas/auth.schema`, so renaming the folder would break them. The
 * migration is deferred until the auth forms are refactored.
 */

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Matches the backend, which rejects an empty/whitespace-only `content`. */
export const POST_MAX_LENGTH = 2000;

const optionalImage = z
  .instanceof(FileList)
  .optional()
  .refine((files) => !files || files.length <= 1, "Only one image is allowed")
  .refine(
    (files) => !files || files.length === 0 || IMAGE_TYPES.includes(files[0].type),
    "Only JPG, PNG, WEBP or GIF images are allowed",
  )
  .refine(
    (files) => !files || files.length === 0 || files[0].size <= MAX_IMAGE_BYTES,
    "Image must be 5 MB or smaller",
  );

export const createPostSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Write something first")
    .max(POST_MAX_LENGTH, `Keep it under ${POST_MAX_LENGTH} characters`),
  image: optionalImage,
});

export const editPostSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "A post cannot be empty")
    .max(POST_MAX_LENGTH, `Keep it under ${POST_MAX_LENGTH} characters`),
});

export type CreatePostFormData = z.infer<typeof createPostSchema>;
export type EditPostFormData = z.infer<typeof editPostSchema>;
