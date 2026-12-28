import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { useLayoutEffect } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import UserLogin from "./pages/UserLogin";
import TrainerLogin from "./pages/TrainerLogin";
import AdminLogin from "./pages/AdminLogin";
import ResetPassword from "./pages/ResetPassword";
import UserDashboard from "./pages/UserDashboard";
import TrainerDashboard from "./pages/TrainerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TrainersPage from "./pages/TrainersPage";
import ExercisesPage from "./pages/ExercisesPage";
import Workouts from "./pages/Workouts";
import DietPlans from "./pages/DietPlans";
import AIDietPlan from "./pages/AIDietPlan";
import Community from "./pages/Community";
import Rewards from "./pages/Rewards";
import Subscriptions from "./pages/Subscriptions";
import BookingHistory from "./pages/BookingHistory";
import PaymentHistory from "./pages/PaymentHistory";
import SetPrice from "./pages/SetPrice";
import BookingRequests from "./pages/BookingRequests";
import MyEarnings from "./pages/MyEarnings";
import ManageUsers from "./pages/ManageUsers";
import ManageTrainers from "./pages/ManageTrainers";
import AllBookings from "./pages/AllBookings";
import AllPayments from "./pages/AllPayments";
import ManageSubscriptions from "./pages/ManageSubscriptions";
import { AIChatbot } from "./components/AIChatbot";

const queryClient = new QueryClient();

/** New pages open at the top; back and forward keep their place. */
const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigation = useNavigationType();
  useLayoutEffect(() => {
    if (navigation !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, navigation]);
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/user-login" element={<UserLogin />} />
            <Route path="/trainer-login" element={<TrainerLogin />} />
            <Route path="/admin-login" element={<AdminLogin />} />

            <Route path="/reset-password" element={<ResetPassword />} />

            {/* User routes */}
            <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["user"]}><UserDashboard /></ProtectedRoute>} />
            <Route path="/workouts" element={<ProtectedRoute allowedRoles={["user"]}><Workouts /></ProtectedRoute>} />
            <Route path="/exercises" element={<ProtectedRoute allowedRoles={["user"]}><ExercisesPage /></ProtectedRoute>} />
            <Route path="/diet-plans" element={<ProtectedRoute allowedRoles={["user"]}><DietPlans /></ProtectedRoute>} />
            <Route path="/ai-diet-plan" element={<ProtectedRoute allowedRoles={["user"]}><AIDietPlan /></ProtectedRoute>} />
            <Route path="/trainers" element={<ProtectedRoute allowedRoles={["user"]}><TrainersPage /></ProtectedRoute>} />
            <Route path="/community" element={<ProtectedRoute allowedRoles={["user"]}><Community /></ProtectedRoute>} />
            <Route path="/rewards" element={<ProtectedRoute allowedRoles={["user"]}><Rewards /></ProtectedRoute>} />
            <Route path="/subscriptions" element={<ProtectedRoute allowedRoles={["user"]}><Subscriptions /></ProtectedRoute>} />

            {/* Shared routes */}
            <Route path="/booking-history" element={<ProtectedRoute allowedRoles={["user", "trainer"]}><BookingHistory /></ProtectedRoute>} />
            <Route path="/payment-history" element={<ProtectedRoute allowedRoles={["user", "trainer", "admin"]}><PaymentHistory /></ProtectedRoute>} />

            {/* Trainer routes */}
            <Route path="/trainer-dashboard" element={<ProtectedRoute allowedRoles={["trainer"]}><TrainerDashboard /></ProtectedRoute>} />
            <Route path="/booking-requests" element={<ProtectedRoute allowedRoles={["trainer"]}><BookingRequests /></ProtectedRoute>} />
            <Route path="/my-earnings" element={<ProtectedRoute allowedRoles={["trainer"]}><MyEarnings /></ProtectedRoute>} />
            <Route path="/set-price" element={<ProtectedRoute allowedRoles={["trainer"]}><SetPrice /></ProtectedRoute>} />

            {/* Admin routes */}
            <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/manage-users" element={<ProtectedRoute allowedRoles={["admin"]}><ManageUsers /></ProtectedRoute>} />
            <Route path="/manage-trainers" element={<ProtectedRoute allowedRoles={["admin"]}><ManageTrainers /></ProtectedRoute>} />
            <Route path="/all-bookings" element={<ProtectedRoute allowedRoles={["admin"]}><AllBookings /></ProtectedRoute>} />
            <Route path="/all-payments" element={<ProtectedRoute allowedRoles={["admin"]}><AllPayments /></ProtectedRoute>} />
            <Route path="/manage-subscriptions" element={<ProtectedRoute allowedRoles={["admin"]}><ManageSubscriptions /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
          <AIChatbot />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
