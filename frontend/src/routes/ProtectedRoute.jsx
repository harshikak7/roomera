
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream">
        <div className="text-center">
          <p className="text-2xl font-extrabold tracking-tight text-charcoal">
            roomera<span className="text-marigold-shadow">.</span>
          </p>
          <p className="mt-3 text-sm text-muted">
            Preparing your space...
          </p>
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/auth"
        replace
        state={{ from: location }}
      />
    )
  }

  return <Outlet />
}
