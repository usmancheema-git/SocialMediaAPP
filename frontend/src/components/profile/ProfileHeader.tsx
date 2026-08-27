import { useState } from "react";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Tape from "@/components/ui/Tape";
import ChangeAvatarModal from "./ChangeAvatarModal";
import EditBioModal from "./EditBioModal";
import FollowButton from "./FollowButton";
import ProfileStats from "./ProfileStats";
import { useAuth } from "@/hooks/useAuth";
import type { UserProfile } from "@/types/user";

export interface ProfileHeaderProps {
  profile: UserProfile;
  patchProfile: (update: (profile: UserProfile) => UserProfile) => void;
}

/**
 * Profile card: avatar, handle, bio, stats, and the right action for the viewer —
 * edit controls on your own profile, a follow button on anyone else's.
 */
export default function ProfileHeader({ profile, patchProfile }: ProfileHeaderProps) {
  const { user, refreshUser } = useAuth();
  const [bioOpen, setBioOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);

  const isSelf = Boolean(user && user._id === profile._id);

  return (
    <div className="relative mb-6 rounded-paper border-4 border-ink bg-paper px-4 pb-5 pt-7 shadow-hard sm:px-6">
      <Tape angle={2} className="-top-3.5 right-8">
        profile
      </Tape>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
        <div className="relative shrink-0 self-start">
          <Avatar src={profile.profilePic} username={profile.username} size="xl" />

          {isSelf && (
            <button
              type="button"
              onClick={() => setAvatarOpen(true)}
              aria-label="Change profile picture"
              title="Change profile picture"
              className="absolute -bottom-2 -right-2 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-paper border-2 border-ink bg-marker text-ink shadow-hard-xs transition-all duration-100 hover:-translate-x-px hover:-translate-y-px hover:shadow-hard-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Icon name="camera" size={16} />
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="min-w-0 break-all font-display text-2xl font-bold leading-tight text-ink">
              @{profile.username}
            </h1>
            {isSelf && <Badge tone="marker">you</Badge>}
          </div>

          {profile.email && isSelf && (
            <p className="mt-0.5 break-all font-mono text-xs text-bark-muted">{profile.email}</p>
          )}

          {profile.bio ? (
            <p className="mt-2 whitespace-pre-line break-words font-body text-[0.9375rem] leading-7 text-bark-text">
              {profile.bio}
            </p>
          ) : (
            <p className="mt-2 font-mono text-xs uppercase tracking-wide text-bark-muted">
              {isSelf ? "No bio yet — add one." : "No bio yet."}
            </p>
          )}

          <ProfileStats
            className="mt-4"
            postCount={profile.postCount}
            followersCount={profile.followersCount}
            followingCount={profile.followingCount}
          />

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {isSelf ? (
              <Button variant="secondary" onClick={() => setBioOpen(true)}>
                <Icon name="pencil" size={15} />
                {profile.bio ? "Edit bio" : "Add bio"}
              </Button>
            ) : (
              <FollowButton profile={profile} patchProfile={patchProfile} />
            )}
          </div>
        </div>
      </div>

      <EditBioModal
        open={bioOpen}
        currentBio={profile.bio}
        onClose={() => setBioOpen(false)}
        onSaved={(bio) => patchProfile((current) => ({ ...current, bio: bio || undefined }))}
      />

      <ChangeAvatarModal
        open={avatarOpen}
        username={profile.username}
        currentAvatar={profile.profilePic}
        onClose={() => setAvatarOpen(false)}
        onSaved={(profilePic) => {
          patchProfile((current) => ({ ...current, profilePic }));
          // Keeps the avatar in the top bar and sidebar in sync.
          void refreshUser();
        }}
      />
    </div>
  );
}
