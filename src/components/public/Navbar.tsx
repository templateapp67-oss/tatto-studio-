import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { BusinessSettings } from '../../lib/types';

type Props = {
  settings: BusinessSettings | null;
};

const NAV_ITEMS: Array<[string, string]> = [
  ['Services', 'services'],
  ['Studio', 'about'],
  ['Book', 'booking'],
  ['Contact', 'footer'],
];

export function Navbar({ settings }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const studio = settings?.business_name || 'Ink Atelier';

  const scrollTo = (id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Two visual modes: "over-dark" (top of page, hero behind it) and "light" (scrolled)
  const isDark = !scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-bone-50/80 backdrop-blur-xl border-b border-ink-900/10 shadow-[0_1px_0_rgba(15,14,12,0.04)]'
          : 'bg-gradient-to-b from-ink-950/55 via-ink-950/25 to-transparent'
      }`}
    >
      <div className="container-page flex h-16 md:h-20 items-center justify-between gap-6">
        {/* Logo */}
        <button
          onClick={() => scrollTo('top')}
          className="flex items-center gap-3 group"
        >
          <span
            className={`relative h-9 w-9 rounded-full grid place-items-center text-xs font-display font-semibold tracking-tight overflow-hidden transition-colors ${
              isDark
                ? 'bg-bone-50 text-ink-900 ring-1 ring-bone-50/20'
                : 'bg-ink-900 text-bone-50'
            }`}
          >
            <span className="absolute inset-0 grain opacity-20" />
            <span className="relative">IA</span>
          </span>
          <span className="flex flex-col leading-none text-left">
            <span
              className={`font-display text-[17px] tracking-tight transition-colors ${
                isDark ? 'text-bone-50' : 'text-ink-900'
              }`}
            >
              {studio}
            </span>
            <span
              className={`mt-1 text-[9px] uppercase tracking-widest-3 transition-colors ${
                isDark ? 'text-bone-100/55' : 'text-ink-400'
              }`}
            >
              Custom Tattoo Studio
            </span>
          </span>
        </button>

        {/* Desktop nav */}
        <nav
          className={`hidden md:flex items-center rounded-full transition-all duration-500 ${
            isDark
              ? 'border border-bone-50/15 bg-bone-50/5 backdrop-blur-md'
              : 'border border-ink-900/10 bg-white/60 backdrop-blur-md'
          } px-1.5 py-1.5`}
        >
          {NAV_ITEMS.map(([label, id]) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className={`relative rounded-full px-4 py-1.5 text-[12.5px] font-medium tracking-wide transition-colors ${
                isDark
                  ? 'text-bone-100/85 hover:text-bone-50 hover:bg-bone-50/10'
                  : 'text-ink-600 hover:text-ink-900 hover:bg-ink-900/5'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className={`hidden lg:inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-medium transition-colors ${
              isDark
                ? 'text-bone-100/70 hover:text-bone-50'
                : 'text-ink-500 hover:text-ink-900'
            }`}
          >
            <Lock />
            Admin
          </Link>

          <button
            onClick={() => scrollTo('booking')}
            className={`group inline-flex items-center gap-2 rounded-full pl-5 pr-1.5 py-1.5 text-[12.5px] font-medium transition-all duration-300 hover:-translate-y-0.5 ${
              isDark
                ? 'bg-bone-50 text-ink-900 hover:bg-white shadow-[0_4px_24px_rgba(255,255,255,0.15)]'
                : 'bg-ink-900 text-bone-50 hover:bg-ink-800 shadow-soft'
            }`}
          >
            <span>Book a session</span>
            <span
              className={`grid h-7 w-7 place-items-center rounded-full transition-colors ${
                isDark ? 'bg-ink-900 text-bone-50' : 'bg-bone-50 text-ink-900'
              }`}
            >
              <Arrow />
            </span>
          </button>

          <button
            className={`md:hidden h-10 w-10 inline-flex items-center justify-center rounded-full transition-colors ${
              isDark
                ? 'text-bone-50 hover:bg-bone-50/10 border border-bone-50/15'
                : 'text-ink-900 hover:bg-ink-900/5 border border-ink-900/10'
            }`}
            onClick={() => setOpen((s) => !s)}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={`md:hidden fixed inset-x-0 top-16 bottom-0 z-30 transition-all duration-500 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-ink-950/40 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
        <div
          className={`relative bg-bone-50 border-t border-ink-900/10 shadow-lift transition-transform duration-500 ${
            open ? 'translate-y-0' : '-translate-y-2'
          }`}
        >
          <div className="container-page py-6">
            <p className="text-[10px] uppercase tracking-widest-3 text-ink-400 mb-3">
              Studio
            </p>
            <nav className="flex flex-col">
              {NAV_ITEMS.map(([label, id]) => (
                <button
                  key={id}
                  onClick={() => scrollTo(id)}
                  className="flex items-center justify-between text-left py-4 border-b border-ink-900/5 group"
                >
                  <span className="font-display text-2xl text-ink-900">{label}</span>
                  <span className="h-9 w-9 rounded-full grid place-items-center border border-ink-900/10 text-ink-500 group-hover:bg-ink-900 group-hover:text-bone-50 group-hover:border-ink-900 transition-colors">
                    <Arrow />
                  </span>
                </button>
              ))}
            </nav>

            <div className="mt-6 flex items-center justify-between">
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 text-sm text-ink-500"
              >
                <Lock />
                Admin sign in
              </Link>
              <button
                onClick={() => scrollTo('booking')}
                className="btn-primary text-[13px] px-5 py-2.5"
              >
                Book a session
              </button>
            </div>

            {(settings?.business_email || settings?.business_phone) && (
              <div className="mt-8 pt-6 border-t border-ink-900/10 flex flex-col gap-1 text-sm text-ink-600">
                {settings?.business_email && <p>{settings.business_email}</p>}
                {settings?.business_phone && <p>{settings.business_phone}</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M3 6h12M3 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path
        d="M2.5 6h6m0 0L6 3.5M8.5 6L6 8.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Lock() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
      <rect x="2.5" y="5.5" width="7" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <path d="M4 5.5V4a2 2 0 014 0v1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
