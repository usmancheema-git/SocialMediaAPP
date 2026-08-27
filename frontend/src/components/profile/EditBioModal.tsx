import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import { saveBio } from "@/api/user.api";
import { bioSchema, BIO_MAX_LENGTH, type BioFormData } from "@/Schemas/profile.schema";
import { toErrorMessage } from "@/types/api";

export interface EditBioModalProps {
  open: boolean;
  currentBio: string | undefined;
  onClose: () => void;
  onSaved: (bio: string) => void;
}

/**
 * Bio editor.
 *
 * The backend splits this across `POST add-bio` (field `newBio`) and
 * `PATCH change-bio` (field `updatedbio`); `saveBio` picks the right one based on
 * whether a bio already exists, so this component only passes text.
 */
export default function EditBioModal({
  open,
  currentBio,
  onClose,
  onSaved,
}: EditBioModalProps) {
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<BioFormData>({
    resolver: zodResolver(bioSchema),
    defaultValues: { bio: currentBio ?? "" },
  });

  useEffect(() => {
    if (open) reset({ bio: currentBio ?? "" });
  }, [open, currentBio, reset]);

  const bio = watch("bio") ?? "";

  const submit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      await saveBio(values.bio.trim(), Boolean(currentBio));
      onSaved(values.bio.trim());
      toast.success("Bio saved");
      onClose();
    } catch (cause) {
      toast.error(toErrorMessage(cause, "Could not save your bio"));
    } finally {
      setSaving(false);
    }
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit bio"
      dismissable={!saving}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={submit} loading={saving}>
            Save
          </Button>
        </>
      }
    >
      <form onSubmit={submit}>
        <Textarea
          label="About you"
          placeholder="A line or two about yourself…"
          rows={4}
          currentLength={bio.length}
          maxLength={BIO_MAX_LENGTH}
          error={errors.bio?.message}
          {...register("bio")}
        />
      </form>
    </Modal>
  );
}
