import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Icon from "@/components/ui/Icon";
import { PostSkeleton } from "@/components/ui/LoadingState";
import PageHeader from "@/components/layout/PageHeader";
import CreatePostForm from "@/components/posts/CreatePostForm";
import PostList from "@/components/posts/PostList";
import { useFeed } from "@/hooks/useFeed";
import { usePostMutations } from "@/hooks/usePostMutations";

/**
 * The feed.
 *
 * This shows ALL posts newest-first, not a following-only timeline, because that
 * is what `GET posts/all-posts` returns and there is no following-feed endpoint
 * (AGENTS.md §8.5). The subtitle says so rather than implying a personalised feed.
 */
export default function HomePage() {
  const {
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
  } = useFeed();

  const { creating, create } = usePostMutations({ onCreated: prependPost });

  return (
    <>
      <PageHeader
        title="The Wall"
        subtitle="Everything posted, newest first"
        actions={
          <Button variant="secondary" size="sm" onClick={refresh} loading={refreshing}>
            <Icon name="refresh" size={14} />
            Refresh
          </Button>
        }
      />

      <CreatePostForm onSubmit={create} submitting={creating} />

      {loading ? (
        <div className="flex flex-col gap-5">
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refresh} retrying={refreshing} />
      ) : posts.length === 0 ? (
        <EmptyState
          icon="comment"
          title="Nothing on the wall yet"
          message="Be the first to write something. Your post shows up here for everyone."
        />
      ) : (
        <>
          <PostList posts={posts} patchPost={patchPost} onDeleted={removePost} />
          {hasMore && (
            <Button
              variant="secondary"
              fullWidth
              className="mt-5"
              onClick={loadMore}
              loading={loadingMore}
            >
              Load more posts
            </Button>
          )}
        </>
      )}
    </>
  );
}
