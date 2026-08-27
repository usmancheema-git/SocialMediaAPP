import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import { editPostSchema, POST_MAX_LENGTH, type EditPostFormData } from "@/Schemas/post.schema";

export interface EditPostModalProps {
  open: boolean;
  initialContent: string;
  saving: boolean;
  onClose: () => void;
  onSave: (content: string) => Promise<boolean>;
}

/**
 * Edits post text.
 *
 * Only `content` is editable — the backend's update endpoint takes nothing else,
 * so there is no way to replace or remove a post's image (AGENTS.md §8.5).
 */
export default function EditPostModal({
  open,
  initialContent,
  saving,
  onClose,
  onSave,
}: EditPostModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<EditPostFormData>({
    resolver: zodResolver(editPostSchema),
    defaultValues: { content: initialContent },
  });

  // Re-seed whenever the dialog opens, so cancelling and reopening discards edits.
  useEffect(() => {
    if (open) reset({ content: initialContent });
  }, [open, initialContent, reset]);

  const content = watch("content") ?? "";

  const submit = handleSubmit(async (values) => {
    if (await onSave(values.content)) onClose();
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit post"
      description="Only the text can be changed"
      dismissable={!saving}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={submit} loading={saving} disabled={!isDirty}>
            Save
          </Button>
        </>
      }
    >
      <form onSubmit={submit}>
        <Textarea
          label="Post text"
          rows={5}
          currentLength={content.length}
          maxLength={POST_MAX_LENGTH}
          error={errors.content?.message}
          {...register("content")}
        />
      </form>
    </Modal>
  );
}
