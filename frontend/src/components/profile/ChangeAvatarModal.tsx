import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import { changeProfilePic } from "@/api/user.api";
import { avatarSchema, type AvatarFormData } from "@/Schemas/profile.schema";
import { toErrorMessage } from "@/types/api";

export interface ChangeAvatarModalProps {
  open: boolean;
  username: string;
  currentAvatar: string | undefined;
  onClose: () => void;
  onSaved: (profilePic: string | undefined) => void;
}

/** Avatar upload with a live preview of the chosen file. */
export default function ChangeAvatarModal({
  open,
  username,
  currentAvatar,
  onClose,
  onSaved,
}: ChangeAvatarModalProps) {
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AvatarFormData>({ resolver: zodResolver(avatarSchema) });

  const field = register("profilePic");

  /**
   * The browser keeps an object URL alive until it is revoked, so tie its lifetime
   * to the state that holds it: React runs this cleanup when the preview is
   * replaced, when it is cleared, and when the dialog unmounts. That removes the
   * need for a ref — and refs may not be read during render, which `handleSubmit`
   * below effectively does when it inlines its callback.
   */
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  /**
   * Resetting lives here rather than in an "on open" effect: state updated
   * synchronously inside an effect body costs an extra render pass
   * (`react-hooks/set-state-in-effect`). Clearing on the way *out* leaves the
   * dialog clean for its next open, from an event handler where setState is fine.
   */
  function handleClose() {
    setPreview(null);
    reset();
    onClose();
  }

  const submit = handleSubmit(async (values) => {
    const file = values.profilePic?.[0];
    if (!file) return;

    setSaving(true);
    try {
      const updated = await changeProfilePic(file);
      onSaved(updated?.profilePic);
      toast.success("Profile picture updated");
      handleClose();
    } catch (cause) {
      toast.error(toErrorMessage(cause, "Could not update your picture"));
    } finally {
      setSaving(false);
    }
  });

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Change profile picture"
      dismissable={!saving}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={submit} loading={saving} disabled={!preview}>
            Upload
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col items-center gap-4">
        <Avatar src={preview ?? currentAvatar} username={username} size="xl" />

        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-paper border-2 border-dashed border-bark-muted px-4 py-2 font-mono text-xs font-bold uppercase tracking-wide text-bark-text transition-colors duration-100 hover:border-ink hover:bg-paper-light hover:text-ink">
          <Icon name="camera" size={16} />
          Choose an image
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            {...field}
            onChange={(event) => {
              void field.onChange(event);

              // The effect above revokes whatever URL this replaces.
              const file = event.target.files?.[0];
              setPreview(file ? URL.createObjectURL(file) : null);
            }}
          />
        </label>

        {errors.profilePic?.message && (
          <p role="alert" className="font-mono text-xs font-bold text-brick">
            {errors.profilePic.message}
          </p>
        )}
      </form>
    </Modal>
  );
}
