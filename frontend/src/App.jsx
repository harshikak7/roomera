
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
function DashboardPlaceholder() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-6">
      <div className="w-full max-w-lg rounded-card border border-roomera-border bg-roomera-white p-10 text-center shadow-lg">
        <h1 className="mb-3 text-3xl font-extrabold text-charcoal">
          You're in!
        </h1>
        <p className="text-sm leading-7 text-muted">
          Authentication was successful. Your Roomera dashboard will be built next.
        </p>
      </div>
    </main>
  )
}

// function DemoPlaceholder() {
//   return (
//     <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center">
//       <span className="text-3xl font-extrabold tracking-tight text-charcoal">
//         roomera<span className="text-marigold-shadow">.</span>
//       </span>

//       <h1 className="mt-8 text-3xl font-extrabold text-charcoal">
//         The demo is coming next!
//       </h1>

//       <p className="mt-3 max-w-md text-sm leading-7 text-muted">
//         We're preparing an interactive Roomera experience so you can explore how roommate matching works.
//       </p>

//       <a
//         href="/"
//         className="mt-8 rounded-full bg-marigold px-7 py-3.5 font-bold text-charcoal transition hover:bg-marigold-hover"
//       >
//         Back to home
//       </a>
//     </main>
//   )
// }

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/demo" element={<DemoPage />} />
        <Route path="/dashboard" element={<DashboardPlaceholder />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
