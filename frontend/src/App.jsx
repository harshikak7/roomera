import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import RegisterPage from "./pages/RegisterPage";
import DemoPage from "./pages/DemoPage";

import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./components/dashboard/DashboardLayout";

import OverviewPage from "./pages/dashboard/OverviewPage.jsx";
import DashboardSectionPage from "./pages/dashboard/DashboardSectionPage.jsx";
import OnboardingPage from "./pages/dashboard/OnboardingPage.jsx";
import ProfilePage from "./pages/dashboard/ProfilePage.jsx";
import DiscoverPage from "./pages/dashboard/DiscoverPage.jsx";

import MatchesPage from "./pages/dashboard/MatchesPage";
import MatchDetailsPage from "./pages/dashboard/MatchDetailsPage";
import ChatsPage from "./pages/dashboard/ChatsPage";

import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminModerationPage from "./pages/admin/AdminModerationPage";

function DashboardPage({ title, description }) {
  return <DashboardSectionPage title={title} description={description} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/demo" element={<DemoPage />} />

        {/* Protected student routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="onboarding" element={<OnboardingPage />} />
            <Route path="profile" element={<ProfilePage />} />

            <Route path="discover" element={<DiscoverPage />} />

            <Route path="matches" element={<MatchesPage />} />
            <Route path="matches/:matchId" element={<MatchDetailsPage />} />

            <Route path="chats" element={<ChatsPage />} />
            <Route path="chats/:studentId" element={<ChatsPage />} />

            <Route
              path="hostel"
              element={
                <DashboardPage
                  title="Room & Allocation"
                  description="View your hostel, room allocation and roommate details."
                />
              }
            />

            <Route
              path="services"
              element={
                <DashboardPage
                  title="My Services"
                  description="Manage optional laundry and mess or catering services."
                />
              }
            />

            <Route
              path="payments"
              element={
                <DashboardPage
                  title="Payments & Billing"
                  description="View service payments, subscription renewals and receipts."
                />
              }
            />

            <Route
              path="maintenance"
              element={
                <DashboardPage
                  title="Maintenance"
                  description="Submit and track maintenance requests."
                />
              }
            />

            <Route
              path="visits-leave"
              element={
                <DashboardPage
                  title="Visits & Leave"
                  description="Manage visitor requests and hostel leave applications."
                />
              }
            />

            <Route
              path="announcements"
              element={
                <DashboardPage
                  title="Announcements"
                  description="Stay updated with important hostel notices and information."
                />
              }
            />

            <Route
              path="settings"
              element={
                <DashboardPage
                  title="Settings"
                  description="Manage your Roomera account and preferences."
                />
              }
            />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
        
        <Route path="/admin" element={<AdminDashboardPage />} />
<Route path="/admin/moderation" element={<AdminModerationPage />} />

      </Routes>
    </BrowserRouter>
  );
}
