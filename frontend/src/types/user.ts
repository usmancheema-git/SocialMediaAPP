/**
 * User models, normalised for frontend use.
 *
 * Backend field naming is inconsistent (AGENTS.md §22 B4/B5): the Mongoose model
 * stores `profilePic`, but several aggregations project `profileImage`, and
 * `getUserProfileData` projects `usrname` (typo) and never projects `username`.
 * The normalisers below absorb all of that so components see one shape.
 */

/** The signed-in user. */
export interface AuthUser {
  _id: string;
  username: string;
  email: string;
  bio?: string;
  profilePic?: string;
  /** User ids following this user. */
  followers: string[];
  /** User ids this user follows. */
  following: string[];
  createdAt?: string;
}

/** Minimal author reference attached to posts and comments. */
export interface UserRef {
  _id: string;
  username: string;
  profilePic?: string;
}

/** Aggregated profile page data from `get-user-profile-data/:username`. */
export interface UserProfile {
  _id: string;
  username: string;
  email?: string;
  bio?: string;
  profilePic?: string;
  postCount: number;
  followersCount: number;
  followingCount: number;
}

/** Loose shape of whatever the backend hands us for a user-ish object. */
interface RawUserLike {
  _id?: unknown;
  username?: unknown;
  usrname?: unknown;
  email?: unknown;
  bio?: unknown;
  profilePic?: unknown;
  profileImage?: unknown;
  followers?: unknown;
  following?: unknown;
  createdAt?: unknown;
  postCount?: unknown;
  followersCount?: unknown;
  followingCount?: unknown;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function asCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** Mongo ids arrive as strings over JSON, but be tolerant of populated docs. */
function asIdList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      if (typeof entry === "string") return entry;
      if (entry && typeof entry === "object" && "_id" in entry) {
        return asString((entry as { _id: unknown })._id);
      }
      return undefined;
    })
    .filter((id): id is string => Boolean(id));
}

/** Reads whichever avatar field this particular endpoint happened to project. */
function pickAvatar(raw: RawUserLike): string | undefined {
  return asString(raw.profilePic) ?? asString(raw.profileImage);
}

/**
 * Normalises the signed-in user.
 *
 * Note: `POST users/auth/register` returns the full Mongoose document including
 * the bcrypt password hash (AGENTS.md §22 B8). Because we build an explicit
 * object here rather than spreading, the hash is dropped — never widen this to
 * `{ ...raw }`.
 */
export function normalizeAuthUser(input: unknown): AuthUser | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as RawUserLike;

  const id = asString(raw._id);
  const username = asString(raw.username) ?? asString(raw.usrname);
  if (!id || !username) return null;

  return {
    _id: id,
    username,
    email: asString(raw.email) ?? "",
    bio: asString(raw.bio),
    profilePic: pickAvatar(raw),
    followers: asIdList(raw.followers),
    following: asIdList(raw.following),
    createdAt: asString(raw.createdAt),
  };
}

/** Normalises an author reference embedded in a post or comment. */
export function normalizeUserRef(input: unknown): UserRef | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as RawUserLike;

  const id = asString(raw._id);
  const username = asString(raw.username) ?? asString(raw.usrname);
  if (!id || !username) return null;

  return { _id: id, username, profilePic: pickAvatar(raw) };
}

/**
 * Normalises the profile aggregation.
 *
 * `fallbackUsername` is the username from the route param. It is required
 * because the backend's projection omits `username` entirely and misspells its
 * replacement as `usrname` (AGENTS.md §22 B4).
 */
export function normalizeUserProfile(
  input: unknown,
  fallbackUsername: string,
): UserProfile | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as RawUserLike;

  const id = asString(raw._id);
  if (!id) return null;

  return {
    _id: id,
    username: asString(raw.username) ?? asString(raw.usrname) ?? fallbackUsername,
    email: asString(raw.email),
    bio: asString(raw.bio),
    profilePic: pickAvatar(raw),
    postCount: asCount(raw.postCount),
    followersCount: asCount(raw.followersCount),
    followingCount: asCount(raw.followingCount),
  };
}
