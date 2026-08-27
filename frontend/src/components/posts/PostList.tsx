import PostCard from "./PostCard";
import type { Post } from "@/types/post";

export interface PostListProps {
  posts: Post[];
  patchPost: (postId: string, update: (post: Post) => Post) => void;
  onDeleted: (postId: string) => void;
  hideAuthor?: boolean;
}

/** Vertical stack of posts. Deliberately thin — all behaviour lives in PostCard. */
export default function PostList({ posts, patchPost, onDeleted, hideAuthor }: PostListProps) {
  return (
    <div className="flex flex-col gap-5">
      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          patchPost={patchPost}
          onDeleted={onDeleted}
          hideAuthor={hideAuthor}
        />
      ))}
    </div>
  );
}
