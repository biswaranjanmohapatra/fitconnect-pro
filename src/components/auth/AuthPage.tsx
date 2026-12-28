import { FormEvent, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { authErrorMessage, homeForRole, isUnconfirmed, type AppRole } from "@/lib/auth";
import { AuthLayout } from "./AuthLayout";
import { Field, Notice, PasswordField, SubmitButton } from "./fields";

type Mode = "login" | "register" | "forgot";
type Message = { kind: "error" | "success"; text: string; canResend?: boolean };

const COPY: Record<AppRole, Record<Mode, { title: string; subtitle: string; submit: string }>> = {
  user: {
    login: { title: "Sign in", subtitle: "Your plan, bookings and streak are waiting.", submit: "Sign in" },
    register: { title: "Create your account", subtitle: "Your numbers set your BMI and calorie targets.", submit: "Create account" },
    forgot: { title: "Reset your password", subtitle: "We'll email you a link to choose a new one.", submit: "Send reset link" },
  },
  trainer: {
    login: { title: "Trainer sign in", subtitle: "See today's bookings, your price and your earnings.", submit: "Sign in" },
    register: { title: "Coach with EVO", subtitle: "List your specialty, set your price, take bookings.", submit: "Create trainer account" },
    forgot: { title: "Reset your password", subtitle: "We'll email you a link to choose a new one.", submit: "Send reset link" },
  },
  admin: {
    login: { title: "Admin sign in", subtitle: "Members, trainers, bookings and payments.", submit: "Sign in" },
    // Admin accounts are granted in the database, never self-registered.
    register: { title: "Admin sign in", subtitle: "", submit: "Sign in" },
    forgot: { title: "Reset your password", subtitle: "We'll email you a link to choose a new one.", submit: "Send reset link" },
  },
};

const MIN_PASSWORD = 6;
const EMPTY = { email: "", password: "", confirm: "", fullName: "", age: "", height: "", weight: "", specialty: "", experience: "beginner" };

/** Expired or used email links come back with the reason in the URL hash. */
const linkError = (hash: string) => new URLSearchParams(hash.replace(/^#/, "")).get("error_description");

export const AuthPage = ({ role }: { role: AppRole }) => {
  const { user, role: accountRole, loading: authLoading } = useAuth();
  const location = useLocation();
  const state = location.state as { from?: string; mode?: Mode } | null;

  const [mode, setMode] = useState<Mode>(role === "admin" && state?.mode === "register" ? "login" : state?.mode ?? "login");
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  useEffect(() => {
    const reason = linkError(location.hash);
    if (reason) setMessage({ kind: "error", text: `${reason}. Sign in, or ask for a new link.` });
  }, [location.hash]);

  // Covers a fresh sign-in, a confirmed email link and an already signed-in visitor.
  if (user && !authLoading) return <Navigate to={state?.from ?? homeForRole(accountRole)} replace />;

  const copy = COPY[role][mode];
  const waiting = busy || (!!user && authLoading);
  const bind = (key: keyof typeof EMPTY) => ({
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });
  const switchMode = (next: Mode) => {
    setMode(next);
    setMessage(null);
  };
  const email = form.email.trim();
  const confirmRedirect = `${window.location.origin}${location.pathname}`;

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: form.password });
    if (error) throw error;
  };

  const register = async () => {
    if (form.password !== form.confirm) throw new Error("The two passwords don't match.");
    const details =
      role === "trainer"
        ? { specialty: form.specialty.trim(), experience: form.experience }
        : { age: parseInt(form.age, 10), height: parseFloat(form.height), weight: parseFloat(form.weight) };

    // A database trigger turns account_type into the role and trainer profile.
    const { data, error } = await supabase.auth.signUp({
      email,
      password: form.password,
      options: {
        data: { full_name: form.fullName.trim(), account_type: role, ...details },
        emailRedirectTo: confirmRedirect,
      },
    });
    if (error) throw error;
    // With confirmation on, Supabase reports a taken email as a user with no identities.
    if (data.user && data.user.identities?.length === 0) throw new Error("User already registered");
    if (!data.session) {
      setMode("login");
      setMessage({ kind: "success", text: `We sent a confirmation link to ${email}. Open it, then sign in.`, canResend: true });
    }
  };

  const sendReset = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
    setMessage({ kind: "success", text: `If ${email} has an account, a reset link is on its way.` });
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
    } catch (error) {
      setMessage({ kind: "error", text: authErrorMessage(error), canResend: isUnconfirmed(error) });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void run(mode === "login" ? signIn : mode === "register" ? register : sendReset);
  };

  const resend = () =>
    run(async () => {
      const { error } = await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: confirmRedirect } });
      if (error) throw error;
      setMessage({ kind: "success", text: `Sent again to ${email}. Check spam if it isn't there in a minute.` });
    });

  const linkClass = "focus-ring rounded font-semibold text-tone-ink underline-offset-4 hover:underline";

  return (
    <AuthLayout role={role} title={copy.title} subtitle={copy.subtitle} busy={waiting}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {message && (
          <Notice kind={message.kind}>
            {message.text}
            {message.canResend && email && (
              <button type="button" onClick={resend} disabled={busy} className="focus-ring mt-1 block rounded font-semibold underline underline-offset-4">
                Send the link again
              </button>
            )}
          </Notice>
        )}

        {mode === "register" && (
          <Field label="Full name" type="text" autoComplete="name" required {...bind("fullName")} />
        )}
        {mode === "register" && role === "user" && (
          <div className="grid grid-cols-3 gap-3">
            <Field label="Age" type="number" inputMode="numeric" min={13} max={100} required {...bind("age")} />
            <Field label="Height (cm)" type="number" inputMode="decimal" min={100} max={250} step="any" required {...bind("height")} />
            <Field label="Weight (kg)" type="number" inputMode="decimal" min={25} max={300} step="any" required {...bind("weight")} />
          </div>
        )}
        {mode === "register" && role === "trainer" && (
          <>
            <Field label="Specialty" type="text" placeholder="Strength and HIIT" required {...bind("specialty")} />
            <div>
              <label htmlFor="experience" className="mb-1.5 block text-sm font-medium">Experience</label>
              <select id="experience" className="auth-input" {...bind("experience")}>
                <option value="beginner">1 to 2 years</option>
                <option value="intermediate">3 to 5 years</option>
                <option value="advanced">More than 5 years</option>
              </select>
            </div>
          </>
        )}

        <Field label="Email" type="email" autoComplete="email" required {...bind("email")} />

        {mode !== "forgot" && (
          <PasswordField
            label="Password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "register" ? MIN_PASSWORD : undefined}
            hint={mode === "register" ? `At least ${MIN_PASSWORD} characters` : undefined}
            required
            trailing={
              mode === "login" && (
                <button type="button" onClick={() => switchMode("forgot")} className="focus-ring rounded text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                  Forgot password?
                </button>
              )
            }
            {...bind("password")}
          />
        )}
        {mode === "register" && (
          <PasswordField label="Repeat password" autoComplete="new-password" required {...bind("confirm")} />
        )}

        <div className="pt-2">
          <SubmitButton busy={waiting}>{copy.submit}</SubmitButton>
        </div>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        {mode === "login" && role !== "admin" && (
          <>New here? <button type="button" onClick={() => switchMode("register")} className={linkClass}>{role === "trainer" ? "Create a trainer account" : "Create an account"}</button></>
        )}
        {mode === "login" && role === "admin" && "Admin access is granted by the site owner."}
        {mode === "register" && (
          <>Already have an account? <button type="button" onClick={() => switchMode("login")} className={linkClass}>Sign in</button></>
        )}
        {mode === "forgot" && (
          <button type="button" onClick={() => switchMode("login")} className={linkClass}>Back to sign in</button>
        )}
      </p>
    </AuthLayout>
  );
};
