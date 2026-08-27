import { normalizeUserRef, type UserRef } from "./user";

/**
 * A comment, normalised.
 *
 * `author` can legitimately be null: `GET comments/all/:postId` returns raw
 * documents where `commentedBy` is an unpopulated ObjectId (AGENTS.md §22 B11).
 * The shaped `comments[]` embedded in the feed/profile aggregations *do* carry
 * author info, so that is our primary source. UI must handle `null`.
 */
export interface Comment {
  _id: string;
  comment: string;
  author: UserRef | null;
  createdAt: string;
}

interface RawComment {
  _id?: unknown;
  comment?: unknown;
  commentedBy?: unknown;
  createdAt?: unknown;
}

export function normalizeComment(input: unknown): Comment | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as RawComment;

  const id = typeof raw._id === "string" ? raw._id : undefined;
  const body = typeof raw.comment === "string" ? raw.comment : undefined;
  if (!id || body === undefined) return null;

  return {
    _id: id,
    comment: body,
    // When the aggregation's $let/$filter finds no matching user it yields an
    // object of nulls, which normalizeUserRef correctly rejects.
    author: normalizeUserRef(raw.commentedBy),
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : new Date(0).toISOString(),
  };
}

export function normalizeComments(input: unknown): Comment[] {
  if (!Array.isArray(input)) return [];
  return input
    .map(normalizeComment)
    .filter((comment): comment is Comment => comment !== null);
}
