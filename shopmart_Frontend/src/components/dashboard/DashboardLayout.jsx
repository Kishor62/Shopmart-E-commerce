import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import DashboardSidebar from "./DashboardSidebar";
import DashboardNavbar from "./DashboardNavbar";
import { FeedbackProvider } from "./Feedback";

// User aur Admin dono dashboards ka frame: sidebar + navbar + page (Outlet).
// variant="user"  -> /dashboard/*      variant="admin" -> /admin/*
export default function DashboardLayout({ variant = "user" }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Page badalne par mobile menu band, aur upar scroll
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <FeedbackProvider>
      <div className="min-h-screen bg-slate-50 lg:flex">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="fixed inset-y-0 w-64">
            <DashboardSidebar variant={variant} />
          </div>
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-64">
              <DashboardSidebar variant={variant} onNavigate={() => setOpen(false)} />
            </div>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <DashboardNavbar variant={variant} menuOpen={open} onMenu={() => setOpen((o) => !o)} />
          <main className="mx-auto max-w-6xl p-4 sm:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </FeedbackProvider>
  );
}
