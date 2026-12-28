import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { AppRole } from "@/lib/auth";

type Profile = { full_name: string; avatar_url: string | null };

interface AuthContextType {
  user: User | null;
  session: Session | null;
  role: AppRole | null;
  profile: Profile | null;
  /** True until the session is known and, when signed in, the role has been looked up. */
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  role: null,
  profile: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

type Account = { userId: string; role: AppRole | null; profile: Profile | null };

async function fetchAccount(userId: string): Promise<Account> {
  const [roleRes, profileRes] = await Promise.all([
    supabase.rpc("get_user_role", { _user_id: userId }),
    supabase.from("profiles").select("full_name, avatar_url").eq("user_id", userId).maybeSingle(),
  ]);
  if (roleRes.error) console.error("Could not load account role:", roleRes.error.message);
  return { userId, role: (roleRes.data as AppRole | null) ?? null, profile: profileRes.data ?? null };
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);

  useEffect(() => {
    // Fires once with the stored session, then on every sign-in, sign-out and refresh.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setSessionReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const user = session?.user ?? null;
  const userId = user?.id;

  useEffect(() => {
    if (!userId) {
      setAccount(null);
      return;
    }
    let cancelled = false;
    fetchAccount(userId)
      .catch((): Account => ({ userId, role: null, profile: null }))
      .then((next) => { if (!cancelled) setAccount(next); });
    return () => { cancelled = true; };
  }, [userId]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
  }, []);

  // An account loaded for someone else (a quick switch of users) doesn't count.
  const current = account && account.userId === userId ? account : null;
  const loading = !sessionReady || (!!userId && !current);

  return (
    <AuthContext.Provider
      value={{ user, session, role: current?.role ?? null, profile: current?.profile ?? null, loading, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};
