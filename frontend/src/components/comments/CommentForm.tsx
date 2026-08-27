import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { commentSchema, COMMENT_MAX_LENGTH, type CommentFormData } from "@/Schemas/comment.schema";

export interface CommentFormProps {
  onSubmit: (text: string) => Promise<boolean>;
  submitting: boolean;
}

/** Single-line comment composer shown at the bottom of an expanded comment list. */
export default function CommentForm({ onSubmit, submitting }: CommentFormProps) {
  const { user } = useAuth();

  // Several posts can have their comment lists open at once, so the field id must
  // be unique per instance or the labels all point at the first input.
  const fieldId = useId();
  const errorId = `${fieldId}-error`;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormData>({
    resolver: zodResolver(commentSchema),
    defaultValues: { comment: "" },
  });

  const submit = handleSubmit(async (values) => {
    if (await onSubmit(values.comment)) reset({ comment: "" });
  });

  return (
    <form onSubmit={submit} className="flex items-start gap-2.5">
      <Avatar src={user?.profilePic} username={user?.username} size="xs" className="mt-1" />

      <div className="min-w-0 flex-1">
        <label htmlFor={fieldId} className="sr-only">
          Add a comment
        </label>
        <div className="flex items-stretch gap-2">
          <input
            id={fieldId}
            type="text"
            placeholder="Add a comment…"
            maxLength={COMMENT_MAX_LENGTH}
            autoComplete="off"
            aria-invalid={errors.comment ? true : undefined}
            aria-describedby={errors.comment ? errorId : undefined}
            className="min-h-10 w-full min-w-0 rounded-paper border-2 border-ink bg-paper-light px-2.5 py-1.5 font-body text-sm text-ink placeholder:font-mono placeholder:text-xs placeholder:text-bark-muted shadow-hard-inset"
            {...register("comment")}
          />
          <Button type="submit" size="sm" loading={submitting} className="shrink-0">
            Send
          </Button>
        </div>

        {errors.comment?.message && (
          <p id={errorId} role="alert" className="mt-1 font-mono text-xs font-bold text-brick">
            {errors.comment.message}
          </p>
        )}
      </div>
    </form>
  );
}
