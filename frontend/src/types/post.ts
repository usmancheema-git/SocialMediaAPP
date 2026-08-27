import { normalizeUserRef, type UserRef } from "./user";
import { normalizeComments, type Comment } from "./comment";

/**
 * A post, normalised.
 *
 * The two list endpoints disagree on field names — the home feed returns
 * `commentsCount` while `users-posts/:username` returns `commentCount`
 * (AGENTS.md §22 B10). Both are collapsed into `commentCount` here.
 *
 * `likes` is the raw array of user ids. It is the ONLY reliable way to tell
 * whether the current user has liked a post: the toggle-like endpoint's
 * response message is wrong on the unlike path (AGENTS.md §22 B2), so like
 * state must always be derived from this array.
 */
export interface Post {
  _id: string;
  content: string;
  image?: string;
  author: UserRef | null;
  likes: string[];
  likeCount: number;
  commentCount: number;
  comments: Comment[];
  createdAt: string;
}

interface RawPost {
  _id?: unknown;
  content?: unknown;
  image?: unknown;
  owner?: unknown;
  likes?: unknown;
  likeCount?: unknown;
  commentCount?: unknown;
  commentsCount?: unknown;
  comments?: unknown;
  createdAt?: unknown;
}

function asIdList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      if (typeof entry === "string") return entry;
      if (entry && typeof entry === "object" && "_id" in entry) {
        const id = (entry as { _id: unknown })._id;
        return typeof id === "string" ? id : undefined;
      }
      return undefined;
    })
    .filter((id): id is string => Boolean(id));
}

export function normalizePost(input: unknown): Post | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as RawPost;

  const id = typeof raw._id === "string" ? raw._id : undefined;
  if (!id) return null;

  const likes = asIdList(raw.likes);
  const comments = normalizeComments(raw.comments);

  const rawLikeCount = typeof raw.likeCount === "number" ? raw.likeCount : undefined;
  const rawCommentCount =
    typeof raw.commentCount === "number"
      ? raw.commentCount
      : typeof raw.commentsCount === "number"
        ? raw.commentsCount
        : undefined;

  return {
    _id: id,
    content: typeof raw.content === "string" ? raw.content : "",
    image: typeof raw.image === "string" && raw.image.length > 0 ? raw.image : undefined,
    author: normalizeUserRef(raw.owner),
    likes,
    // Prefer the server's count, but fall back to the array length so a post
    // created client-side (no aggregation) still renders correctly.
    likeCount: rawLikeCount ?? likes.length,
    commentCount: rawCommentCount ?? comments.length,
    comments,
    createdAt:
      typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString(),
  };
}

export function normalizePosts(input: unknown): Post[] {
  if (!Array.isArray(input)) return [];
  return input.map(normalizePost).filter((post): post is Post => post !== null);
}

/** True when `userId` appears in the post's likes array. */
export function isLikedBy(post: Post, userId: string | undefined): boolean {
  if (!userId) return false;
  return post.likes.includes(userId);
}
