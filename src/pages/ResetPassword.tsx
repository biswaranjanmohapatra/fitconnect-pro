import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { authErrorMessage, homeForRole } from "@/lib/auth";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Notice, PasswordField, SubmitButton } from "@/components/auth/fields";

/** Opened from the emailed reset link, which signs the person in for this one change. */
export default function ResetPassword() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(authErrorMessage(updateError));
      return;
    }
    toast.success("Password changed");
    navigate(homeForRole(role), { replace: true });
  };

  const expired = !loading && !user;

  return (
    <AuthLayout role={role ?? "user"} title="Choose a new password" subtitle="You'll stay signed in on this device." busy={busy || loading} showTabs={false}>
      {expired ? (
        <div className="space-y-6">
          <Notice kind="error">This reset link has expired or was already used.</Notice>
          <Link to="/user-login" state={{ mode: "forgot" }} className="focus-ring inline-flex h-12 items-center rounded-full bg-tone px-6 font-semibold text-tone-foreground">
            Get a new link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <Notice kind="error">{error}</Notice>}
          <PasswordField label="New password" autoComplete="new-password" minLength={6} hint="At least 6 characters" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <PasswordField label="Repeat new password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <div className="pt-2"><SubmitButton busy={busy || loading}>Save password</SubmitButton></div>
        </form>
      )}
    </AuthLayout>
  );
}
