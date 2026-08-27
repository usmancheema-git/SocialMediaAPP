import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { followUser, unfollowUser } from "@/api/user.api";
import { useAuth } from "./useAuth";
import { toErrorMessage } from "@/types/api";
import type { UserProfile } from "@/types/user";

export interface UseFollowResult {
  isFollowing: boolean;
  /** True when this profile is the signed-in user (no follow button). */
  isSelf: boolean;
  pending: boolean;
  toggle: () => Promise<void>;
}

/**
 * Follow / unfollow.
 *
 * The profile endpoint does not report whether *you* follow this user, so the
 * answer is derived from `following[]` on the signed-in user from
 * `users/account/me`. That array is the source of truth, which is why a
 * successful toggle calls `refreshUser()`.
 */
export function useFollow(
  profile: UserProfile | null,
  patchProfile: (update: (profile: UserProfile) => UserProfile) => void,
): UseFollowResult {
  const { user, refreshUser } = useAuth();
  const [pending, setPending] = useState(false);

  const isSelf = Boolean(user && profile && user._id === profile._id);
  const isFollowing = Boolean(user && profile && user.following.includes(profile._id));

  const toggle = useCallback(async () => {
    if (!profile || !user || isSelf || pending) return;

    const wasFollowing = user.following.includes(profile._id);
    const delta = wasFollowing ? -1 : 1;

    setPending(true);
    patchProfile((current) => ({
      ...current,
      followersCount: Math.max(0, current.followersCount + delta),
    }));

    try {
      const message = wasFollowing
        ? await unfollowUser(profile.username)
        : await followUser(profile.username);

      // Re-read the session so `following[]` reflects the change app-wide.
      await refreshUser();
      toast.success(message);
    } catch (cause) {
      patchProfile((current) => ({
        ...current,
        followersCount: Math.max(0, current.followersCount - delta),
      }));
      toast.error(toErrorMessage(cause, "Could not update follow status"));
    } finally {
      setPending(false);
    }
  }, [profile, user, isSelf, pending, patchProfile, refreshUser]);

  return { isFollowing, isSelf, pending, toggle };
}
