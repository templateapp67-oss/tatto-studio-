import { IMAGES } from '../../lib/images';
import type { BusinessSettings } from '../../lib/types';

type Props = {
  settings: BusinessSettings | null;
};

export function Hero({ settings }: Props) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const studio = settings?.business_name || 'Ink Atelier';

  return (
    <section id="top" className="relative isolate overflow-hidden bg-ink-950 text-bone-50">
      <div className="absolute inset-0">
        <img
          src={IMAGES.hero}
          alt="Modern tattoo studio with dim editorial lighting and an artist sketching at the workstation"
          className="h-full w-full object-cover opacity-60 animate-slow-zoom"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/40 via-ink-950/70 to-ink-950" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_30%_20%,rgba(200,169,106,0.18),transparent)]" />
        <div className="absolute inset-0 grain opacity-25 mix-blend-overlay" />
      </div>

      <div className="container-page relative pt-32 pb-24 md:pt-44 md:pb-32">
        <div className="grid grid-cols-12 gap-8 items-end">
          <div className="col-span-12 lg:col-span-8 animate-fade-up">
            <div className="inline-flex items-center gap-3 mb-8">
              <span className="h-px w-10 bg-accent-gold/60" />
              <span className="text-[11px] tracking-widest-3 uppercase text-bone-100/70">
                Custom Tattoo Studio · Est. 2014
              </span>
            </div>

            <h1 className="display-xl text-balance">
              <span className="text-bone-50">Hand-drawn artwork,</span>
              <br />
              <span className="italic text-bone-100/90 font-light">
                worn for a lifetime.
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-base md:text-lg text-bone-100/70 leading-relaxed text-pretty">
              {studio} is a small, considered studio for custom tattoo work — fine line,
              bold black, and illustrative pieces designed in conversation with each
              client. Every appointment begins with a quiet consultation.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <button
                onClick={() => scrollTo('booking')}
                className="inline-flex items-center gap-2 rounded-full bg-bone-50 px-6 py-3.5 text-sm font-medium text-ink-900 transition-all duration-300 hover:bg-white hover:-translate-y-0.5 hover:shadow-lift"
              >
                Book your consultation
                <Arrow />
              </button>
              <button
                onClick={() => scrollTo('services')}
                className="inline-flex items-center gap-2 rounded-full border border-bone-50/25 px-6 py-3.5 text-sm font-medium text-bone-50 transition-all duration-300 hover:bg-bone-50/10"
              >
                View services
              </button>
            </div>

            <div className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-4 text-[12px] tracking-widest-2 uppercase text-bone-100/55">
              <Meta label="Custom design" />
              <Meta label="Fine line" />
              <Meta label="Cover-ups" />
              <Meta label="By appointment" />
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4 animate-fade-up">
            <div className="relative ml-auto w-full max-w-sm">
              <div className="absolute -inset-2 rounded-3xl bg-gradient-to-br from-accent-gold/30 to-accent-rust/20 blur-2xl" />
              <div className="relative overflow-hidden rounded-2xl border border-bone-50/10 shadow-lift">
                <img
                  src={IMAGES.artistSketching}
                  alt="Tattoo artist sketching a custom design on paper"
                  className="aspect-[3/4] w-full object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-ink-950 to-transparent">
                  <p className="text-[11px] uppercase tracking-widest-2 text-bone-100/60">
                    Studio · Now booking
                  </p>
                  <p className="font-display text-lg mt-1">
                    Spring residency open
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 inset-x-0 h-12 bg-gradient-to-b from-transparent to-bone-50" />
    </section>
  );
}

function Meta({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-1 w-1 rounded-full bg-accent-gold" />
      {label}
    </div>
  );
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path
        d="M3 7h8m0 0L7.5 3.5M11 7l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
