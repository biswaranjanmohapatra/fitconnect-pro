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
  Menu,
  X,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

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

const visitorLinks = [
  { to: "#week", label: "The week" },
  { to: "#plans", label: "Plans" },
  { to: "#coaches", label: "For coaches" },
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

/** `overlay` drops the border, for pages where the nav floats over a full-screen picture. */
export const Navbar = ({ overlay = false }: { overlay?: boolean }) => {
  const { user, role, profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = async () => {
    setDropdownOpen(false);
    await signOut();
    navigate("/user-login");
  };

  return (
    <nav
      aria-label="Main"
      className={cn(
        "sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80",
        overlay && !menuOpen ? "border-transparent" : "border-border",
      )}
    >
      <div className="container flex h-16 items-center justify-between gap-4">
        <Logo />

        {!user && (
          <div className="mr-auto hidden items-center gap-1 pl-6 md:flex">
            {visitorLinks.map((link) => (
              <a key={link.to} href={link.to} className="focus-ring rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                {link.label}
              </a>
            ))}
          </div>
        )}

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

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="focus-ring flex h-10 w-10 items-center justify-center rounded-lg border border-border lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link to="/user-login" className="focus-ring rounded-full px-3 py-2 text-sm font-semibold transition-colors hover:text-primary sm:px-4">
              Sign in
            </Link>
            <Link to="/user-login" state={{ mode: "register" }} className="focus-ring rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-foreground/85">
              Join
            </Link>
          </div>
        )}
      </div>

      {user && menuOpen && (
        <div id="mobile-menu" className="container grid grid-cols-2 gap-1 border-t border-border py-3 lg:hidden">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                "focus-ring rounded-md px-3 py-3 text-sm font-medium",
                location.pathname === link.to ? "bg-secondary text-primary" : "text-foreground hover:bg-secondary",
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};
