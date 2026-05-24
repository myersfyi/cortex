import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  CalendarDays,
  FileText,
  Home,
  Receipt,
  Settings as SettingsIcon,
  Users,
} from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import { useEffect } from "react";
import { getSettings } from "../data/repo";
import { isEmpty, seedDemoData } from "../data/seed";

const NAV = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/quotes", label: "Quotes", icon: FileText },
  { to: "/invoices", label: "Invoices", icon: Receipt },
  { to: "/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

export default function Layout() {
  const location = useLocation();
  const settings = useLiveQuery(() => getSettings(), []);

  useEffect(() => {
    // First-launch seed (only when DB is fully empty)
    (async () => {
      if (await isEmpty()) {
        const shouldSeed = window.confirm(
          "Welcome to DirtNap CRM!\n\nLoad demo data (a few sample customers, services, a quote, an invoice, and a scheduled job) so you can explore?\n\nYou can wipe it from Settings anytime."
        );
        if (shouldSeed) await seedDemoData();
      }
    })();
  }, []);

  const onPrintPage =
    location.pathname.startsWith("/quotes/") ||
    location.pathname.startsWith("/invoices/");

  return (
    <div className="min-h-full flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col bg-ink-950 text-white p-4 no-print">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <Logo />
          <div>
            <div className="font-semibold leading-tight">
              {settings?.businessName ?? "DirtNap"}
            </div>
            <div className="text-xs text-ink-300">CRM</div>
          </div>
        </Link>
        <nav className="flex flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                  isActive
                    ? "bg-brand-600 text-white"
                    : "text-ink-200 hover:bg-ink-900"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto text-xs text-ink-400 pt-6">
          {settings?.tagline}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="md:hidden sticky top-0 z-20 bg-ink-950 text-white px-4 py-3 flex items-center gap-3 no-print">
          <Logo />
          <div className="font-semibold">
            {settings?.businessName ?? "DirtNap CRM"}
          </div>
        </header>

        <main
          className={`flex-1 ${onPrintPage ? "" : "pb-20"} md:pb-6 px-4 py-4 md:px-6 md:py-6 max-w-5xl w-full mx-auto`}
        >
          <Outlet />
        </main>

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-ink-200 grid grid-cols-6 no-print">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-2 text-[10px] gap-0.5 ${
                  isActive ? "text-brand-600" : "text-ink-500"
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>

        <DbStats />
      </div>
    </div>
  );
}

function DbStats() {
  const counts = useLiveQuery(async () => {
    const [c, q, i, j] = await Promise.all([
      db.customers.count(),
      db.quotes.count(),
      db.invoices.count(),
      db.jobs.count(),
    ]);
    return { c, q, i, j };
  }, []);
  if (!counts) return null;
  return null; // reserved for future status display
}

function Logo() {
  return (
    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center shadow-inner">
      <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" aria-hidden>
        <path
          d="M12 3c-3 4-5 7-5 10a5 5 0 0 0 10 0c0-3-2-6-5-10z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
