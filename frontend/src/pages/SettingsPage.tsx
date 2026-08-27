import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Icon from "@/components/ui/Icon";
import Input from "@/components/ui/Input";
import PageHeader from "@/components/layout/PageHeader";
import { changePassword, deleteAccount } from "@/api/user.api";
import { useAuth } from "@/hooks/useAuth";
import { changePasswordSchema, type ChangePasswordFormData } from "@/Schemas/profile.schema";
import { toErrorMessage } from "@/types/api";

/**
 * Account settings: password change and account deletion.
 *
 * Only what the backend actually supports (AGENTS.md §8.5) — there is no endpoint
 * for changing a username or email, so those are not offered as broken controls.
 */
export default function SettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [savingPassword, setSavingPassword] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { oldPassword: "", newPassword: "", confirmPassword: "" },
  });

  const submitPassword = handleSubmit(async (values) => {
    setSavingPassword(true);
    try {
      const message = await changePassword(values.oldPassword, values.newPassword);
      toast.success(message);
      reset();
    } catch (cause) {
      toast.error(toErrorMessage(cause, "Could not change your password"));
    } finally {
      setSavingPassword(false);
    }
  });

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteAccount();
      toast.success("Account deleted");
      navigate("/login", { replace: true });
    } catch (cause) {
      toast.error(toErrorMessage(cause, "Could not delete your account"));
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <>
      <PageHeader title="Settings" subtitle={user ? `@${user.username}` : undefined} />

      <div className="flex flex-col gap-6">
        <Card major flush>
          <div className="flex items-center gap-2.5 border-b-2 border-dashed border-ink px-5 py-3">
            <Icon name="lock" size={18} />
            <h2 className="font-display text-lg font-bold text-ink">Change password</h2>
          </div>

          <form onSubmit={submitPassword} className="flex flex-col gap-4 px-5 py-5">
            <Input
              label="Current password"
              type="password"
              autoComplete="current-password"
              error={errors.oldPassword?.message}
              {...register("oldPassword")}
            />
            <Input
              label="New password"
              type="password"
              autoComplete="new-password"
              hint="At least 6 characters."
              error={errors.newPassword?.message}
              {...register("newPassword")}
            />
            <Input
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />

            <div>
              <Button type="submit" loading={savingPassword}>
                Update password
              </Button>
            </div>
          </form>
        </Card>

        <Card major flush className="border-brick">
          <div className="flex items-center gap-2.5 border-b-2 border-dashed border-brick px-5 py-3">
            <span className="text-brick">
              <Icon name="alert" size={18} />
            </span>
            <h2 className="font-display text-lg font-bold text-ink">Delete account</h2>
          </div>

          <div className="px-5 py-5">
            <p className="font-body text-sm leading-6 text-bark-text">
              This removes your account permanently. Your posts, comments and likes go with it, and
              there is no way to get any of it back.
            </p>

            <div className="mt-4">
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                <Icon name="trash" size={15} />
                Delete my account
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete your account?"
        message="This is permanent. Your posts, comments and likes are all deleted and cannot be recovered."
        confirmLabel="Delete everything"
        loading={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
