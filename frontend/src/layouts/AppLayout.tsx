import { useCallback, useMemo, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import TopBar from "@/components/layout/TopBar";
import SideNav from "@/components/navigation/SideNav";
import MobileTabBar from "@/components/navigation/MobileTabBar";
import { buildNavItems } from "@/components/navigation/nav-items";
import { useAuth } from "@/hooks/useAuth";
import { toErrorMessage } from "@/types/api";

/**
 * Shell for every authenticated route.
 *
 * Responsive structure (AGENTS.md §17) — three genuinely different layouts, not
 * one desktop layout squeezed down:
 *   mobile   top bar + single column + fixed bottom tab bar
 *   tablet   top bar with inline nav + single wider column
 *   desktop  top bar + sticky sidebar + centred content column
 */
export default function AppLayout() {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  const items = useMemo(() => buildNavItems(user?.username), [user?.username]);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Signed out");
      navigate("/login", { replace: true });
    } catch (cause) {
      // `logoutUser` clears the local session even when the request fails, so the
      // user is signed out either way — just report what happened.
      toast.error(toErrorMessage(cause, "Signed out locally, but the server call failed"));
    } finally {
      setLoggingOut(false);
    }
  }, [logout, navigate]);

  return (
    <div className="min-h-screen">
      <TopBar items={items} onLogout={handleLogout} loggingOut={loggingOut} />

      <div className="mx-auto flex max-w-6xl gap-6 px-3 pt-5 sm:px-5 lg:gap-8">
        <SideNav items={items} />

        {/* pb-24 clears the fixed mobile tab bar. */}
        <main className="min-w-0 flex-1 pb-24 md:pb-10">
          <Outlet />
        </main>
      </div>

      <MobileTabBar items={items} />
    </div>
  );
}
