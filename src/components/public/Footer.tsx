import { Link } from 'react-router-dom';
import type { BusinessSettings } from '../../lib/types';

type Props = {
  settings: BusinessSettings | null;
};

export function Footer({ settings }: Props) {
  const studio = settings?.business_name || 'Ink Atelier';
  const year = new Date().getFullYear();

  return (
    <footer id="footer" className="relative bg-ink-950 text-bone-50">
      <div className="absolute inset-0 grain opacity-20" />
      <div className="container-page relative pt-20 pb-10">
        <div className="grid grid-cols-12 gap-10 pb-14 border-b border-bone-50/10">
          <div className="col-span-12 md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-9 w-9 rounded-full bg-bone-50 grid place-items-center text-ink-900 text-xs font-display font-semibold">
                IA
              </span>
              <p className="font-display text-2xl">{studio}</p>
            </div>
            <p className="mt-5 text-bone-100/65 max-w-sm text-pretty leading-relaxed text-sm">
              A small custom tattoo studio focused on fine line, illustrative,
              and considered blackwork. By appointment only.
            </p>
            <div className="mt-8 flex items-center gap-3">
              <a className="h-9 w-9 rounded-full grid place-items-center border border-bone-50/15 hover:bg-bone-50/10 transition" href="#" aria-label="Instagram">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M3 8a5 5 0 015-5h8a5 5 0 015 5v8a5 5 0 01-5 5H8a5 5 0 01-5-5V8z" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>
                </svg>
              </a>
              <a className="h-9 w-9 rounded-full grid place-items-center border border-bone-50/15 hover:bg-bone-50/10 transition" href="#" aria-label="TikTok">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M14 4v9a4 4 0 11-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M14 4c0 3 2.5 5 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </a>
              <a className="h-9 w-9 rounded-full grid place-items-center border border-bone-50/15 hover:bg-bone-50/10 transition" href="#" aria-label="Email">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M3 7h18v10H3z" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M3 8l9 6 9-6" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </a>
            </div>
          </div>

          <div className="col-span-6 md:col-span-3">
            <p className="text-[11px] uppercase tracking-widest-3 text-bone-100/50 mb-4">
              Visit
            </p>
            <p className="text-sm text-bone-100/80 leading-relaxed">
              {settings?.business_address || 'By appointment only — address shared on confirmation.'}
            </p>
            <p className="mt-4 text-sm text-bone-100/80">
              Tue — Sat
              <br />
              By appointment
            </p>
          </div>

          <div className="col-span-6 md:col-span-2">
            <p className="text-[11px] uppercase tracking-widest-3 text-bone-100/50 mb-4">
              Studio
            </p>
            <ul className="space-y-2.5 text-sm text-bone-100/80">
              {settings?.business_email && (
                <li>
                  <a href={`mailto:${settings.business_email}`} className="hover:text-bone-50">
                    {settings.business_email}
                  </a>
                </li>
              )}
              {settings?.business_phone && (
                <li>
                  <a href={`tel:${settings.business_phone}`} className="hover:text-bone-50">
                    {settings.business_phone}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="col-span-12 md:col-span-2">
            <p className="text-[11px] uppercase tracking-widest-3 text-bone-100/50 mb-4">
              Studio Access
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-sm text-bone-100/80 hover:text-bone-50"
            >
              Admin sign in
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2 6h7m0 0L6.5 3.5M9 6L6.5 8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
            </Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-[12px] text-bone-100/50">
          <p>© {year} {studio}. All rights reserved.</p>
          <p>Custom tattoos · By appointment · Hand-drawn artwork</p>
        </div>
      </div>
    </footer>
  );
}
