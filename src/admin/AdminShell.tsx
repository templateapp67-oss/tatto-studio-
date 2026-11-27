import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth } from './useAdminAuth';
import { useBusinessSettings } from '../lib/useBusinessSettings';

const NAV = [
  { to: '/admin', label: 'Overview', end: true, icon: IconGrid },
  { to: '/admin/appointments', label: 'Appointments', icon: IconCalendar },
  { to: '/admin/services', label: 'Services', icon: IconSpark },
  { to: '/admin/hours', label: 'Business Hours', icon: IconClock },
  { to: '/admin/blocked', label: 'Blocked Dates', icon: IconBlock },
  { to: '/admin/settings', label: 'Business Settings', icon: IconSettings },
];

export default function AdminShell() {
  const { user, signOut } = useAdminAuth();
  const { settings } = useBusinessSettings();
  const loc = useLocation();
  const current = NAV.find((n) => (n.end ? loc.pathname === n.to : loc.pathname.startsWith(n.to)));

  return (
    <div className="min-h-screen bg-bone-50">
      <div className="flex">
        <aside className="hidden lg:flex w-64 flex-col border-r hairline bg-white sticky top-0 h-screen">
          <div className="px-6 pt-7 pb-6 border-b hairline">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-full bg-ink-900 grid place-items-center text-bone-50 text-xs font-display font-semibold">
                IA
              </span>
              <div>
                <p className="font-display text-base leading-none">
                  {settings?.business_name || 'Ink Atelier'}
                </p>
                <p className="text-[10px] uppercase tracking-widest-3 text-ink-400 mt-1">
                  Studio Console
                </p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-3 overflow-y-auto">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end as boolean | undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 my-0.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-ink-900 text-bone-50'
                        : 'text-ink-600 hover:bg-ink-900/5 hover:text-ink-900'
                    }`
                  }
                >
                  <Icon />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="p-4 border-t hairline">
            <div className="rounded-lg bg-bone-100/60 p-3">
              <p className="text-[10px] uppercase tracking-widest-2 text-ink-400">Signed in</p>
              <p className="mt-1 text-sm font-medium truncate">{user?.email}</p>
              <button
                onClick={signOut}
                className="mt-3 text-[12px] text-ink-500 hover:text-ink-900 inline-flex items-center gap-1.5"
              >
                Sign out
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6h7m0 0L6.5 3.5M9 6L6.5 8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          <header className="sticky top-0 z-20 bg-bone-50/85 backdrop-blur-xl border-b hairline">
            <div className="px-6 md:px-10 h-16 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <p className="text-[11px] uppercase tracking-widest-2 text-ink-400 hidden md:block">
                  Studio Console /
                </p>
                <p className="font-display text-lg">{current?.label || 'Dashboard'}</p>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href="/"
                  className="btn-ghost text-[12px]"
                  target="_blank"
                  rel="noreferrer"
                >
                  View public site ↗
                </a>
              </div>
            </div>
            <div className="lg:hidden border-t hairline overflow-x-auto no-scrollbar">
              <nav className="flex px-4 py-2 gap-1">
                {NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end as boolean | undefined}
                    className={({ isActive }) =>
                      `whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] ${
                        isActive ? 'bg-ink-900 text-bone-50' : 'text-ink-500'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </header>

          <div className="p-6 md:p-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function IconGrid() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/>
    </svg>
  );
}
function IconCalendar() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="3" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M2 6.5h12M5.5 2v2M10.5 2v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}
function IconSpark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 2v4M8 10v4M2 8h4M10 8h4M4 4l2 2M10 10l2 2M12 4l-2 2M6 10l-2 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}
function IconClock() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M8 4.5V8l2.5 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}
function IconBlock() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M4 4l8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}
function IconSettings() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M8 1.5v1.7M8 12.8v1.7M3.4 3.4l1.2 1.2M11.4 11.4l1.2 1.2M1.5 8h1.7M12.8 8h1.7M3.4 12.6l1.2-1.2M11.4 4.6l1.2-1.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}
