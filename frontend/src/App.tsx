import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import AuthProvider from "./context/AuthProvider";
import ErrorBoundary from "./components/layout/ErrorBoundary";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicOnlyRoute from "./components/auth/PublicOnlyRoute";
import AppLayout from "./layouts/AppLayout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProfilePage from "./pages/ProfilePage";
import RegisterPage from "./pages/RegisterPage";
import SettingsPage from "./pages/SettingsPage";
import { useTheme } from "./context/ThemeProvider";

/**
 * Route tree.
 *
 *   PublicOnlyRoute   /login, /register — a signed-in user is bounced to "/"
 *   ProtectedRoute    everything inside AppLayout
 *   *                 404, outside both guards so it works either way
 *
 * `LoginPage` and `RegisterPage` (and the forms inside them) are the developer's
 * own work and are intentionally left as-is (AGENTS.md §19/§20.4). The login
 * redirect still works without touching them: `api/auth.api.ts` writes the token
 * into `authSession`, and `PublicOnlyRoute` reacts to that.
 */
export default function App() {
  const { theme } = useTheme();

  return (
    <ErrorBoundary>
      <AuthProvider>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/u/:username" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={3500}
          newestOnTop
          closeOnClick
          theme={theme}
          // Nudged down so toasts clear the sticky top bar.
          className="mt-14"
        />
      </AuthProvider>
    </ErrorBoundary>
  );
}
