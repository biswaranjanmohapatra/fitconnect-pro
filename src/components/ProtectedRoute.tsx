import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ("user" | "trainer" | "admin")[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) return <Navigate to="/user-login" replace />;

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    const redirect = role === "admin" ? "/admin-dashboard" : role === "trainer" ? "/trainer-dashboard" : "/dashboard";
    return <Navigate to={redirect} replace />;
  }

  return <>{children}</>;
};
