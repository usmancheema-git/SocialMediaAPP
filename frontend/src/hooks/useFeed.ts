import { useCallback, useEffect, useState } from "react";
import { getFeed } from "@/api/post.api";
import { toErrorMessage } from "@/types/api";
import type { Post } from "@/types/post";

export interface UseFeedResult {
  posts: Post[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  /** True during a manual refetch, so the UI can keep showing stale posts. */
  refreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  /** Replaces a single post in place — used by like/edit/comment mutations. */
  patchPost: (postId: string, update: (post: Post) => Post) => void;
  /** Drops a post after a successful delete, with no refetch. */
  removePost: (postId: string) => void;
  /** Puts a freshly created post at the top of the feed. */
  prependPost: (post: Post) => void;
}

/**
 * Owns the home feed.
 *
 * There is no data-fetching library and no pagination endpoint (AGENTS.md §10,
 * §8.5), so this is a plain fetch-on-mount hook plus local mutators that keep the
 * list in sync after a write instead of refetching everything.
 */
export function useFeed(): UseFeedResult {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetches and stores the feed.
   *
   * Every `setState` lives inside a promise callback rather than after an `await`:
   * the `react-hooks/set-state-in-effect` analysis inlines whatever the effect
   * calls and treats an `async` body as synchronous, so `await`-then-set still
   * reads as a cascading render to it. Callbacks are the shape the rule wants —
   * "subscribe, and call setState when the external system answers".
   *
   * The initial `loading: true` above covers the first load, and `refresh()` sets
   * `refreshing` from an event handler, which is a perfectly good place to do it.
   */
  const load = useCallback(
    () =>
      getFeed(1)
        .then((next) => {
          setPosts(next.posts);
          setPage(next.pagination.page);
          setHasMore(next.pagination.hasMore);
          setError(null);
        })
        .catch((cause: unknown) => {
          setError(toErrorMessage(cause, "Could not load the feed"));
        })
        .finally(() => {
          setLoading(false);
          setRefreshing(false);
        }),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
  }, [load]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const next = await getFeed(page + 1);
      setPosts((current) => [...current, ...next.posts]);
      setPage(next.pagination.page);
      setHasMore(next.pagination.hasMore);
    } catch (cause: unknown) {
      setError(toErrorMessage(cause, "Could not load more posts"));
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, page]);

  const patchPost = useCallback((postId: string, update: (post: Post) => Post) => {
    setPosts((current) => current.map((post) => (post._id === postId ? update(post) : post)));
  }, []);

  const removePost = useCallback((postId: string) => {
    setPosts((current) => current.filter((post) => post._id !== postId));
  }, []);

  const prependPost = useCallback((post: Post) => {
    setPosts((current) => [post, ...current]);
  }, []);

  return {
    posts,
    loading,
    loadingMore,
    hasMore,
    refreshing,
    error,
    refresh,
    loadMore,
    patchPost,
    removePost,
    prependPost,
  };
}
