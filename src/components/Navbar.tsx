import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LogOut,
  Dumbbell,
  User,
  Award,
  Shield,
  ChevronDown,
  LayoutDashboard,
  CreditCard,
  Calendar,
  Users,
  TrendingUp,
  DollarSign,
  BookOpen,
  Crown,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";

const userLinks = [
  { to: "/", label: "Home" },
  { to: "/workouts", label: "Workouts" },
  { to: "/exercises", label: "Exercises" },
  { to: "/diet-plans", label: "Diet Plans" },
  { to: "/trainers", label: "Trainers" },
  { to: "/community", label: "Community" },
  { to: "/rewards", label: "Rewards" },
  { to: "/subscriptions", label: "Subscriptions" },
  { to: "/booking-history", label: "Booking History" },
  { to: "/payment-history", label: "Payment History" },
];

const trainerLinks = [
  { to: "/", label: "Home" },
  { to: "/trainer-dashboard", label: "Dashboard" },
  { to: "/community", label: "Community" },
];

const adminLinks = [
  { to: "/", label: "Home" },
  { to: "/admin-dashboard", label: "Dashboard" },
];


const userDropdownLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/booking-history", label: "Booking History", icon: Calendar },
  { to: "/payment-history", label: "Payment History", icon: CreditCard },
  { to: "/subscriptions", label: "Subscriptions", icon: BookOpen },
];

const trainerDropdownLinks = [
  { to: "/trainer-dashboard", label: "Trainer Dashboard", icon: LayoutDashboard },
  { to: "/booking-requests", label: "My Bookings", icon: Calendar },
  { to: "/my-earnings", label: "Earnings", icon: TrendingUp },
  { to: "/set-price", label: "Set Price", icon: DollarSign },
];

const adminDropdownLinks = [
  { to: "/admin-dashboard", label: "Admin Dashboard", icon: LayoutDashboard },
  { to: "/manage-users", label: "Manage Users", icon: Users },
  { to: "/manage-trainers", label: "Manage Trainers", icon: Award },
  { to: "/all-payments", label: "All Payments", icon: CreditCard },
];

// Role configuration map
const roleConfig = {
  admin: {
    icon: Crown,
    label: "Admin",
    tooltip: "Admin",
    avatarBorder: "border-red-500",
    avatarBg: "bg-red-500/15 text-red-400",
    glowClass: "avatar-glow-admin",
    badgeClass: "role-badge-admin",
    accentColor: "text-red-400",
    hoverBg: "hover:bg-red-500/10",
  },
  trainer: {
    icon: Dumbbell,
    label: "Trainer",
    tooltip: "Trainer",
    avatarBorder: "border-blue-500",
    avatarBg: "bg-blue-500/15 text-blue-400",
    glowClass: "avatar-glow-trainer",
    badgeClass: "role-badge-trainer",
    accentColor: "text-blue-400",
    hoverBg: "hover:bg-blue-500/10",
  },
  user: {
    icon: User,
    label: "User",
    tooltip: "User",
    avatarBorder: "border-emerald-500",
    avatarBg: "bg-emerald-500/15 text-emerald-400",
    glowClass: "avatar-glow-user",
    badgeClass: "role-badge-user",
    accentColor: "text-emerald-400",
    hoverBg: "hover:bg-emerald-500/10",
  },
} as const;

export const Navbar = () => {
  const { user, role, profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentRole = role ?? "user";
  const config = roleConfig[currentRole];
  const links = currentRole === "admin" ? adminLinks : currentRole === "trainer" ? trainerLinks : userLinks;
  const dropdownLinks = currentRole === "admin" ? adminDropdownLinks : currentRole === "trainer" ? trainerDropdownLinks : userDropdownLinks;

  const AvatarIcon = config.icon;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    await signOut();
    navigate("/user-login");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/50 bg-primary/10">
            <Dumbbell className="h-5 w-5 text-primary" />
          </div>
          <div className="leading-none">
            <span className="font-display text-lg text-primary">EVO</span>
            <span className="font-display text-lg text-foreground ml-1">FITNESS</span>
          </div>
        </Link>

        {user && (
          <div className="hidden lg:flex items-center gap-1 overflow-x-auto animate-fade-in">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-2 text-xs font-medium transition-colors rounded-md whitespace-nowrap ${
                  location.pathname === link.to
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}

        {user ? (
          <div className="flex items-center gap-3 shrink-0 relative" ref={dropdownRef}>
            {/* Profile Avatar Dropdown */}
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 cursor-pointer group"
              title={config.tooltip}
              aria-label={`Profile menu - ${config.label}`}
              id="profile-avatar-button"
            >
              {/* Glowing Avatar Circle */}
              <div className={`relative ${config.glowClass}`}>
                <div
                  className={`h-10 w-10 rounded-full border-2 ${config.avatarBorder} ${config.avatarBg} flex items-center justify-center transition-all duration-300 group-hover:scale-110`}
                >
                  <AvatarIcon className="h-5 w-5" />
                </div>
              </div>

              {/* Role Badge Pill */}
              <span className={`${config.badgeClass} items-center gap-1.5 hidden sm:flex`}>
                <Shield className="h-3 w-3" />
                {config.label}
              </span>

              <ChevronDown
                className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-border bg-card shadow-2xl py-0 z-50 overflow-hidden dropdown-animate"
                id="profile-dropdown-menu"
              >
                {/* Header with Name, Email, Role Badge */}
                <div className="px-4 py-4 border-b border-border bg-gradient-to-br from-card to-secondary/30">
                  <div className="flex items-center gap-3">
                    {/* Mini avatar in dropdown */}
                    <div
                      className={`h-10 w-10 rounded-full border-2 ${config.avatarBorder} ${config.avatarBg} flex items-center justify-center shrink-0`}
                    >
                      <AvatarIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {profile?.full_name || config.label}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {user?.email || "No email"}
                      </p>
                      <span className={`${config.badgeClass} inline-flex items-center gap-1 mt-1.5`}>
                        <AvatarIcon className="h-3 w-3" />
                        {config.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Menu Links */}
                <div className="py-1.5">
                  {dropdownLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setDropdownOpen(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-all duration-200 ${
                        location.pathname === link.to
                          ? `${config.accentColor} bg-secondary/50 font-medium`
                          : `text-muted-foreground hover:text-foreground ${config.hoverBg}`
                      }`}
                      id={`dropdown-link-${link.to.replace(/\//g, "-").slice(1)}`}
                    >
                      <link.icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  ))}
                </div>

                {/* Logout */}
                <div className="border-t border-border">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-destructive hover:bg-destructive/10 w-full transition-all duration-200"
                    id="logout-button"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-3 shrink-0 animate-fade-in">
            <Link to="/user-login" className="group relative flex items-center gap-2 overflow-hidden rounded-full border border-primary/50 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-primary-foreground hover:shadow-[0_0_20px_-5px_hsl(var(--primary))]">
              <User className="h-4 w-4" />
              <span>Member Login</span>
            </Link>
            <Link to="/trainer-login" className="group relative flex items-center gap-2 overflow-hidden rounded-full border border-accent/50 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent transition-all hover:bg-accent hover:text-accent-foreground hover:shadow-[0_0_20px_-5px_hsl(var(--accent))]">
              <Dumbbell className="h-4 w-4" />
              <span>Trainer Login</span>
            </Link>
            <Link to="/admin-login" className="group relative flex items-center gap-2 overflow-hidden rounded-full border border-red-500/50 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-500 transition-all hover:bg-red-500 hover:text-white hover:shadow-[0_0_20px_-5px_rgba(239,68,68,0.5)]">
              <Shield className="h-4 w-4" />
              <span>Admin</span>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};
