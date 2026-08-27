import { Link, useParams } from "react-router-dom";
import { buttonClasses } from "@/components/ui/button-classes";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Icon from "@/components/ui/Icon";
import LoadingState from "@/components/ui/LoadingState";
import ProfileHeader from "@/components/profile/ProfileHeader";
import PostList from "@/components/posts/PostList";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { pluralize } from "@/utils/format";

/** A user's profile and their posts. Route: `/u/:username`. */
export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const { profile, posts, loading, error, notFound, reload, patchProfile, patchPost, removePost } =
    useProfile(username);

  if (loading) {
    return <LoadingState label="Loading profile" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  if (notFound || !profile) {
    return (
      <EmptyState
        icon="user"
        title="No such user"
        message={`Nobody here goes by "${username}". Usernames are exact — there is no search yet.`}
        action={
          <Link to="/" className={buttonClasses({ variant: "secondary" })}>
            <Icon name="back" size={15} />
            Back to the feed
          </Link>
        }
      />
    );
  }

  const isSelf = Boolean(user && user._id === profile._id);

  return (
    <>
      <ProfileHeader profile={profile} patchProfile={patchProfile} />

      <h2 className="mb-4 font-display text-xl font-bold text-ink">
        {pluralize(posts.length, "post")}
      </h2>

      {posts.length === 0 ? (
        <EmptyState
          icon="comment"
          title={isSelf ? "You haven't posted yet" : "Nothing posted yet"}
          message={isSelf ? "Head to the feed and write your first post." : undefined}
          action={
            isSelf ? (
              <Link to="/" className={buttonClasses({})}>
                <Icon name="plus" size={15} />
                Write a post
              </Link>
            ) : undefined
          }
        />
      ) : (
        // The author is in the header right above, so the per-card author row is
        // redundant here.
        <PostList posts={posts} patchPost={patchPost} onDeleted={removePost} hideAuthor />
      )}
    </>
  );
}
