export type AppRole = "user" | "trainer" | "admin";

export const homeForRole = (role: AppRole | null | undefined) =>
  role === "admin" ? "/admin-dashboard" : role === "trainer" ? "/trainer-dashboard" : "/dashboard";

export const loginForPath = (path: string) => {
  if (/^\/(admin-dashboard|manage-|all-)/.test(path)) return "/admin-login";
  if (/^\/(trainer-dashboard|booking-requests|my-earnings|set-price)/.test(path)) return "/trainer-login";
  return "/user-login";
};

/** Supabase errors, reworded so the person knows what to do next. */
export function authErrorMessage(error: unknown): string {
  const { message = "", code = "" } = (error ?? {}) as { message?: string; code?: string };
  const text = `${code} ${message}`.toLowerCase();

  if (text.includes("invalid login credentials") || text.includes("invalid_credentials"))
    return "That email and password don't match. Check both, or reset your password.";
  if (isUnconfirmed(error)) return "Confirm your email first. Open the link we sent you, then sign in.";
  if (text.includes("already registered") || text.includes("user_already_exists"))
    return "There's already an account with this email. Sign in instead.";
  if (text.includes("weak_password") || text.includes("password should be"))
    return message || "Choose a longer password.";
  if (text.includes("rate limit") || text.includes("rate_limit") || text.includes("security purposes"))
    return "Too many tries. Wait a minute, then try again.";
  if (text.includes("failed to fetch") || text.includes("networkerror") || text.includes("load failed"))
    return "Can't reach the server. Check your connection and try again.";
  if (text.includes("not_authorized") || text.includes("not authorized"))
    return "The site can't send email to this address yet. The site owner needs to set up email sending in Supabase.";
  if (text.includes("invalid api key"))
    return "The app isn't connected to its database. The site owner needs to check the Supabase key.";
  return message || "Something went wrong. Try again.";
}

export function isUnconfirmed(error: unknown): boolean {
  const { message = "", code = "" } = (error ?? {}) as { message?: string; code?: string };
  return code === "email_not_confirmed" || message.toLowerCase().includes("email not confirmed");
}
