import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Service } from '../../lib/types';
import { formatDuration, formatPrice } from '../../lib/format';
import { serviceImage } from '../../lib/images';

type Props = {
  onSelect: (service: Service) => void;
};

export function Services({ onSelect }: Props) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true });
      if (alive) {
        setServices((data as Service[]) ?? []);
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section id="services" className="relative py-24 md:py-32 bg-bone-50">
      <div className="container-page">
        <div className="flex items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">— Services & Sessions</p>
            <h2 className="display-lg text-balance">
              Considered work, <span className="italic font-light">made to last.</span>
            </h2>
            <p className="mt-6 text-ink-600 leading-relaxed max-w-lg">
              Each booking begins with a private consultation to understand the
              artwork, placement, and feeling you want to carry. Pricing is a
              starting point — final quotes are confirmed in studio.
            </p>
          </div>
          <div className="hidden md:flex flex-col items-end text-right">
            <p className="text-[11px] uppercase tracking-widest-3 text-ink-400">Studio hours</p>
            <p className="font-display text-lg mt-1">Tue — Sat · By appointment</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="card overflow-hidden h-[420px] animate-pulse"
              >
                <div className="h-56 bg-ink-100" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-2/3 bg-ink-100 rounded" />
                  <div className="h-3 w-full bg-ink-100/70 rounded" />
                  <div className="h-3 w-4/5 bg-ink-100/70 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <EmptyServices />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, i) => (
              <ServiceCard key={s.id} service={s} index={i} onSelect={onSelect} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  index,
  onSelect,
}: {
  service: Service;
  index: number;
  onSelect: (s: Service) => void;
}) {
  return (
    <article
      className="group relative card overflow-hidden transition-all duration-500 hover:shadow-card hover:-translate-y-1"
      style={{ animation: 'fadeUp 0.6s both', animationDelay: `${index * 60}ms` }}
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={serviceImage(service.name)}
          alt={service.name}
          className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/40 via-transparent to-transparent" />
        <div className="absolute top-4 left-4">
          <span className="badge bg-bone-50/95 text-ink-700">
            <span className="h-1 w-1 rounded-full bg-accent-gold" />
            {formatDuration(service.duration_minutes)}
          </span>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-xl tracking-tight text-ink-900">
            {service.name}
          </h3>
          <p className="font-display text-xl text-ink-900 whitespace-nowrap">
            {formatPrice(service.price)}
          </p>
        </div>

        {service.description && (
          <p className="mt-3 text-sm text-ink-600 leading-relaxed line-clamp-3">
            {service.description}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between border-t hairline pt-5">
          <span className="text-[11px] uppercase tracking-widest-2 text-ink-400">
            From · per session
          </span>
          <button
            onClick={() => onSelect(service)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-900 transition-colors hover:text-accent-rust"
          >
            Book
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              className="transition-transform group-hover:translate-x-0.5"
            >
              <path
                d="M2 6h7m0 0L6.5 3.5M9 6L6.5 8.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}

function EmptyServices() {
  return (
    <div className="card p-12 text-center">
      <p className="font-display text-2xl text-ink-700">
        New services coming soon.
      </p>
      <p className="mt-3 text-sm text-ink-500">
        Please reach out directly to schedule a session.
      </p>
    </div>
  );
}
