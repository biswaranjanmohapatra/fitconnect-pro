import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Shield, Mail, Lock, User, Eye, EyeOff, ArrowRight } from "lucide-react";
import { toast } from "sonner";

type Mode = "login" | "register";

export default function AdminLogin() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "register") {
        if (password !== confirmPassword) {
          toast.error("Passwords do not match");
          setLoading(false);
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;
        if (data.user) {
          await supabase.from("user_roles").insert({ user_id: data.user.id, role: "admin" as any });
          toast.success("Admin account created!");
          navigate("/admin-dashboard");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const roleRes = await supabase.rpc("get_user_role", { _user_id: data.user.id });
        if (roleRes.data !== "admin") {
          toast.error("This is not an admin account");
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }
        navigate("/admin-dashboard");
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-admin/50 bg-admin/10">
            <Shield className="h-7 w-7 text-admin" />
          </div>
          <h1 className="font-display text-3xl">{mode === "login" ? "ADMIN SIGN IN" : "ADMIN REGISTRATION"}</h1>
          <p className="text-sm text-muted-foreground">
            {mode === "login" ? "Access administration panel" : "Register as administrator"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <input type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary pl-11 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-admin focus:outline-none" required />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary pl-11 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-admin focus:outline-none" required />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <input type={showPassword ? "text" : "password"} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary pl-11 pr-10 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-admin focus:outline-none" required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-muted-foreground">
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {mode === "register" && (
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary pl-11 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-admin focus:outline-none" required />
            </div>
          )}
          <button type="submit" disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-admin py-3 font-semibold text-foreground transition-opacity hover:opacity-90 disabled:opacity-50">
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Register as Admin"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="space-y-1 mt-6 text-center text-xs text-muted-foreground">
          <Link to="/user-login" className="block hover:text-foreground">← Back to User Login</Link>
          <Link to="/trainer-login" className="block hover:text-foreground">← Back to Trainer Login</Link>
        </div>
      </div>
    </div>
  );
}
