import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Textarea from "@/components/ui/Textarea";
import Tape from "@/components/ui/Tape";
import { useAuth } from "@/hooks/useAuth";
import { createPostSchema, POST_MAX_LENGTH, type CreatePostFormData } from "@/Schemas/post.schema";
import type { CreatePostInput } from "@/api/post.api";

export interface CreatePostFormProps {
  onSubmit: (input: CreatePostInput) => Promise<boolean>;
  submitting: boolean;
}

/**
 * Feed composer, styled as a note pinned to the top of the page.
 *
 * The image field is a `FileList` because that is what a native file input gives
 * react-hook-form, and the zod schema validates that shape (mirroring the
 * existing register form's `profilePicture` field).
 */
export default function CreatePostForm({ onSubmit, submitting }: CreatePostFormProps) {
  const { user } = useAuth();
  const [preview, setPreview] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CreatePostFormData>({
    resolver: zodResolver(createPostSchema),
    defaultValues: { content: "" },
  });

  const content = watch("content") ?? "";
  const imageField = register("image");

  /** Revokes the previous object URL before creating a new one — these leak otherwise. */
  function setPreviewFrom(files: FileList | null) {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    const file = files?.[0];
    if (!file) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(file);
    previewUrlRef.current = url;
    setPreview(url);
  }

  const submit = handleSubmit(async (values) => {
    const ok = await onSubmit({
      content: values.content,
      image: values.image?.[0] ?? null,
    });

    if (ok) {
      reset({ content: "" });
      setPreviewFrom(null);
    }
  });

  return (
    <form
      onSubmit={submit}
      className="relative mb-6 rounded-paper border-4 border-ink bg-paper px-4 pb-4 pt-7 shadow-hard sm:px-5"
    >
      <Tape angle={-2} className="-top-3.5 left-6">
        new post
      </Tape>

      <div className="flex gap-3">
        <Avatar src={user?.profilePic} username={user?.username} size="sm" className="mt-1" />

        <div className="min-w-0 flex-1">
          <Textarea
            label="What's on your mind?"
            placeholder="Write it down…"
            rows={3}
            currentLength={content.length}
            maxLength={POST_MAX_LENGTH}
            error={errors.content?.message}
            {...register("content")}
          />
        </div>
      </div>

      {preview && (
        <div className="mt-3 sm:ml-12">
          <div className="relative inline-block max-w-full rounded-paper border-2 border-ink bg-paper-light p-1.5 shadow-hard-xs">
            <img
              src={preview}
              alt="Selected image preview"
              className="max-h-56 w-auto max-w-full rounded-[2px] object-contain"
            />
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 sm:ml-12">
        <div>
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-paper border-2 border-dashed border-bark-muted px-3 py-2 font-mono text-xs font-bold uppercase tracking-wide text-bark-text transition-colors duration-100 hover:border-ink hover:bg-paper-light hover:text-ink">
            <Icon name="image" size={16} />
            {preview ? "Change image" : "Add image"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              {...imageField}
              onChange={(event) => {
                void imageField.onChange(event);
                setPreviewFrom(event.target.files);
              }}
            />
          </label>

          {errors.image?.message && (
            <p role="alert" className="mt-1 font-mono text-xs font-bold text-brick">
              {errors.image.message}
            </p>
          )}
        </div>

        <Button type="submit" loading={submitting} disabled={content.trim().length === 0}>
          Post it
        </Button>
      </div>
    </form>
  );
}
