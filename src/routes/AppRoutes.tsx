import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router";
import Login from "../pages/auth/Login";
import Logout from "../pages/auth/Logout";
import DashboardLayout from "../components/layouts/DashboardLayout";
import Dashboard from "../pages/dashboard/Dashboard";
import ForgotPassword from "../pages/auth/ForgotPassword";
import VerifyOtp from "../pages/auth/VerifyOtp";
import ResetPassword from "../pages/auth/ResetPassword";
import ClubRequest from "../pages/clubRequest/ClubRequest";
import ViewClubRequest from "../pages/viewClubRequest/ViewClubRequest";
import ClubList from "../pages/clubs/ClubList";
import { useEffect } from "react";
import { useAuthStore } from "../store/auth.store";
import EditClubRequest from "../pages/editClubRequest/EditClubRequest";
import FacilitiesPage from "../pages/appSettings/FacilitiesPage";
import ClubTypesPage from "../pages/appSettings/ClubTypesPage";
import GeminiKeyPage from "../pages/appSettings/GeminiKeyPage";
import MasterPricingPage from "../pages/appSettings/MasterPricingPage";
import GymContractPage from "../pages/clubs/GymContractPage";
import UserList from "../pages/users/UserList";
import UserDetail from "../pages/users/UserDetail";
import EditUser from "../pages/users/EditUser";
import Profile from "../pages/profile/Profile";
import NotFound from "../pages/notFound/NotFound";
import DashboardNotFound from "../pages/notFound/DashboardNotFound";
import EarningsPage from "../pages/earnings/EarningsPage";
import CheckInPage from "../pages/checkIn/CheckInPage";
import PayoutsPage from "../pages/payouts/PayoutsPage";
import SettingsPage from "../pages/settings/SettingsPage";
import FormSubmissionsList from "../pages/formSubmissions/FormSubmissionsList";
import ViewFormSubmission from "../pages/formSubmissions/ViewFormSubmission";
 
const ProtectedRoute = () => {
  const location = useLocation();
  if (!localStorage.getItem("user")) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
};

const AppRoutes = () => {
  const { setSession } = useAuthStore();
  useEffect(() => {
    if (localStorage.getItem("user")) {
      setSession(
        JSON.parse(localStorage.getItem("user") || "").jwt,
        JSON.parse(localStorage.getItem("user") || "").user.id,
      );
    }
  }, [setSession]);
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/logout" element={<Logout />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/404" element={<NotFound />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<Profile />} />
        {/* <Route path="/club-request" element={<ClubRequest />} />
        <Route path="/view-club-request/:id" element={<ViewClubRequest />} /> */}
        {/* <Route path="/clubs" element={<ClubList />} /> */}
        <Route path="/users">
          <Route index element={<UserList />} />
          <Route path="view/:docId" element={<UserDetail />} />
          <Route path="edit/:docId" element={<EditUser />} />
        </Route>
        <Route path="/earnings" element={<EarningsPage />} />
        <Route path="/check-in" element={<CheckInPage />} />
        <Route path="/payouts" element={<PayoutsPage />} />

        {/* Nested /app */}

        <Route path="/club-request">
          <Route index element={<ClubRequest />} />
          <Route path="view/:id" element={<ViewClubRequest />} />
          <Route path="edit/:id" element={<EditClubRequest />} />
        </Route>

        <Route path="/form-submissions">
          <Route index element={<FormSubmissionsList />} />
          <Route path="view/:id" element={<ViewFormSubmission />} />
        </Route>

        <Route path="/clubs">
          <Route index element={<ClubList />} />
          <Route path="view/:id" element={<ViewClubRequest />} />
          <Route path="edit/:id" element={<EditClubRequest />} />
          <Route path="contract/:id" element={<GymContractPage />} />
          <Route path="commissions/:id" element={<GymContractPage />} />
        </Route>

        <Route path="/app">
          <Route index element={<Navigate to="facilities" replace />} />
          <Route path="facilities" element={<FacilitiesPage />} />
          <Route path="club-types" element={<ClubTypesPage />} />
          <Route path="gemini-key" element={<GeminiKeyPage />} />
          <Route path="master-pricing" element={<MasterPricingPage />} />
        </Route>

        <Route path="/not-found" element={<DashboardNotFound />} />
        <Route path="*" element={<DashboardNotFound />} />
      </Route>

      {/* Catch-all 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
