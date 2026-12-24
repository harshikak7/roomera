
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import RegisterPage from './pages/RegisterPage'
import DemoPage from './pages/DemoPage'

import ProtectedRoute from './routes/ProtectedRoute'
import DashboardLayout from './components/dashboard/DashboardLayout'

import OverviewPage from './pages/dashboard/OverviewPage.jsx'
import DashboardSectionPage from './pages/dashboard/DashboardSectionPage.jsx'
import OnboardingPage from './pages/dashboard/OnboardingPage.jsx'
function DashboardPage({ title, description }) {
  return (
    <DashboardSectionPage
      title={title}
      description={description}
    />
  )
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
            <Route
              path="profile"
              element={
                <DashboardPage
                  title="My Profile"
                  description="Manage your personal details, introduction and roommate preferences."
                />
              }
            />

            <Route
              path="discover"
              element={
                <DashboardPage
                  title="Discover Roommates"
                  description="Explore students who may be compatible with your lifestyle."
                />
              }
            />

            <Route
              path="matches"
              element={
                <DashboardPage
                  title="My Matches"
                  description="View your connections and manage roommate confirmations."
                />
              }
            />

            <Route
              path="chats"
              element={
                <DashboardPage
                  title="Chats"
                  description="Your conversations with potential roommates will appear here."
                />
              }
            />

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
      </Routes>
    </BrowserRouter>
  )
}
