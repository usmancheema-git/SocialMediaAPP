import { useCallback, useEffect, useState } from "react";
import { getUserProfile } from "@/api/user.api";
import { getUserPosts } from "@/api/post.api";
import { toErrorMessage } from "@/types/api";
import type { Post } from "@/types/post";
import type { UserProfile } from "@/types/user";

export interface UseProfileResult {
  profile: UserProfile | null;
  posts: Post[];
  loading: boolean;
  error: string | null;
  /** True when the request succeeded but the username does not exist. */
  notFound: boolean;
  reload: () => Promise<void>;
  patchProfile: (update: (profile: UserProfile) => UserProfile) => void;
  patchPost: (postId: string, update: (post: Post) => Post) => void;
  removePost: (postId: string) => void;
}

/**
 * Loads a profile and that user's posts.
 *
 * The two requests run in parallel and fail independently: a profile with zero
 * posts is a normal empty state, not an error, and a posts failure should not
 * blank out the header.
 */
export function useProfile(username: string | undefined): UseProfileResult {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  /** Which username the state above actually belongs to — see `loading` below. */
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  /**
   * Every `setState` lives inside the promise callback rather than after an
   * `await`: the `react-hooks/set-state-in-effect` analysis inlines whatever the
   * effect calls and treats an `async` body as synchronous, so `await`-then-set
   * still reads as a cascading render to it.
   *
   * "Still loading" is therefore derived from `loadedFor` rather than assigned up
   * front, which also means navigating from one profile to another shows the
   * loading state instead of the previous user.
   */
  const load = useCallback(() => {
    // With no username in the URL there is nothing to fetch; `notFound` below
    // already reports that case.
    if (!username) return Promise.resolve();

    return Promise.allSettled([getUserProfile(username), getUserPosts(username)]).then(
      ([profileResult, postsResult]) => {
        if (profileResult.status === "fulfilled") {
          setProfile(profileResult.value);
          setMissing(profileResult.value === null);
          setError(null);
        } else {
          // A 404 here means "no such user", which is a UI state, not a fault.
          const status = (profileResult.reason as { status?: number } | null)?.status;
          if (status === 404) {
            setProfile(null);
            setMissing(true);
            setError(null);
          } else {
            setError(toErrorMessage(profileResult.reason, "Could not load this profile"));
          }
        }

        setPosts(postsResult.status === "fulfilled" ? postsResult.value : []);
        setLoadedFor(username);
      },
    );
  }, [username]);

  useEffect(() => {
    void load();
  }, [load]);

  // Called from an event handler, so setting state before the await is fine here.
  const reload = useCallback(async () => {
    setLoadedFor(null);
    await load();
  }, [load]);

  const patchProfile = useCallback((update: (profile: UserProfile) => UserProfile) => {
    setProfile((current) => (current ? update(current) : current));
  }, []);

  const patchPost = useCallback((postId: string, update: (post: Post) => Post) => {
    setPosts((current) => current.map((post) => (post._id === postId ? update(post) : post)));
  }, []);

  const removePost = useCallback((postId: string) => {
    setPosts((current) => current.filter((post) => post._id !== postId));
  }, []);

  return {
    profile,
    posts,
    // With no username there is nothing to fetch, so this is not "loading" — it is
    // simply a route that cannot resolve to a user.
    loading: Boolean(username) && loadedFor !== username,
    error,
    notFound: !username || missing,
    reload,
    patchProfile,
    patchPost,
    removePost,
  };
}
