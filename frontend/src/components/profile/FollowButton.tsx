import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { useFollow } from "@/hooks/useFollow";
import type { UserProfile } from "@/types/user";

export interface FollowButtonProps {
  profile: UserProfile;
  patchProfile: (update: (profile: UserProfile) => UserProfile) => void;
}

/** Follow / unfollow toggle. Renders nothing on your own profile. */
export default function FollowButton({ profile, patchProfile }: FollowButtonProps) {
  const { isFollowing, isSelf, pending, toggle } = useFollow(profile, patchProfile);

  if (isSelf) return null;

  return (
    <Button
      variant={isFollowing ? "secondary" : "primary"}
      onClick={toggle}
      loading={pending}
      aria-pressed={isFollowing}
    >
      <Icon name={isFollowing ? "check" : "plus"} size={15} />
      {isFollowing ? "Following" : "Follow"}
    </Button>
  );
}
