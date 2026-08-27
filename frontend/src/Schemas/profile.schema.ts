import { z } from "zod";

/** Profile + account form schemas. */

export const BIO_MAX_LENGTH = 300;

export const bioSchema = z.object({
  bio: z.string().trim().max(BIO_MAX_LENGTH, `Keep it under ${BIO_MAX_LENGTH} characters`),
});

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export const avatarSchema = z.object({
  profilePic: z
    .instanceof(FileList)
    .refine((files) => files.length === 1, "Choose an image")
    .refine(
      (files) => files.length === 0 || AVATAR_TYPES.includes(files[0].type),
      "Only JPG, PNG or WEBP images are allowed",
    )
    .refine(
      (files) => files.length === 0 || files[0].size <= MAX_AVATAR_BYTES,
      "Image must be 5 MB or smaller",
    ),
});

/**
 * Password change. The 6-character minimum mirrors the register schema so the
 * two cannot drift apart.
 */
export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(6, "New password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((values) => values.newPassword !== values.oldPassword, {
    message: "New password must be different from the current one",
    path: ["newPassword"],
  });

export type BioFormData = z.infer<typeof bioSchema>;
export type AvatarFormData = z.infer<typeof avatarSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
