import api from "@/lib/axios";
import { normalizePost, normalizePosts, type Post } from "@/types/post";
import type { ApiEnvelope, MsgWrapped } from "@/types/api";

/**
 * Post service layer.
 *
 * The two list endpoints have different envelope shapes and different field
 * names for the comment count; both are unwrapped and normalised here so
 * components only ever see `Post` (AGENTS.md §8.3).
 */

export interface CreatePostInput {
  content: string;
  image?: File | null;
}

export const createPost = async ({ content, image }: CreatePostInput): Promise<Post | null> => {
  const formData = new FormData();
  formData.append("content", content);
  if (image) formData.append("image", image);

  // Content-Type omitted on purpose — axios adds the multipart boundary.
  const response = await api.post<ApiEnvelope<MsgWrapped<unknown>>>(
    "posts/create-post",
    formData,
  );

  return normalizePost(response.data?.data?.msg);
};

export interface FeedPagination {
  page: number;
  limit: number;
  count: number;
  hasMore: boolean;
}

export interface FeedPage {
  posts: Post[];
  pagination: FeedPagination;
}

/** Home feed, returned newest-first in pages. */
export const getFeed = async (page = 1, limit = 10): Promise<FeedPage> => {
  try {
    const response = await api.get<ApiEnvelope<{ posts: unknown[]; pagination: FeedPagination }>>(
      `posts/all-posts?page=${page}&limit=${limit}`,
    );
    const data = response.data?.data;

    return {
      posts: normalizePosts(data?.posts ?? []),
      pagination: data?.pagination ?? { page, limit, count: 0, hasMore: false },
    };
  } catch (error) {
    console.error("GET FEED ERROR:", error);
    throw error;
  }
};

/** A single user's posts. This endpoint returns a flat array, with no `msg` key. */
export const getUserPosts = async (username: string): Promise<Post[]> => {
  const response = await api.get<ApiEnvelope<unknown[]>>(
    `posts/users-posts/${encodeURIComponent(username)}`,
  );
  return normalizePosts(response.data?.data);
};

/**
 * Single post by id.
 *
 * WARNING: this returns the raw document, so `owner` is an unpopulated ObjectId
 * and `author` will normalise to `null`. There is no user-by-id endpoint to
 * resolve it with, which is why the app has no standalone post-detail page
 * (AGENTS.md §8.6). Kept for completeness.
 */
export const getPostById = async (postId: string): Promise<Post | null> => {
  const response = await api.get<ApiEnvelope<MsgWrapped<unknown>>>(
    `posts/${encodeURIComponent(postId)}`,
  );
  return normalizePost(response.data?.data?.msg);
};

/** Owner only; the backend returns 403 for anyone else. */
export const updatePostContent = async (postId: string, content: string): Promise<Post | null> => {
  const response = await api.patch<ApiEnvelope<unknown>>(
    `posts/update-post-content/${encodeURIComponent(postId)}`,
    { content },
  );
  return normalizePost(response.data?.data);
};

export const deletePost = async (postId: string): Promise<void> => {
  await api.delete<ApiEnvelope<null>>(`posts/delete-post/${encodeURIComponent(postId)}`);
};
