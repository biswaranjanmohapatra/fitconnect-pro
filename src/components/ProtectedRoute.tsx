import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { homeForRole, loginForPath, type AppRole } from "@/lib/auth";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: AppRole[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user, role, loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background" role="status" aria-label="Loading">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) return <Navigate to={loginForPath(pathname)} state={{ from: pathname }} replace />;

  // An account with no role gets member access only, never trainer or admin pages.
  const effectiveRole = role ?? "user";
  if (allowedRoles && !allowedRoles.includes(effectiveRole)) {
    return <Navigate to={homeForRole(effectiveRole)} replace />;
  }

  return <>{children}</>;
};
