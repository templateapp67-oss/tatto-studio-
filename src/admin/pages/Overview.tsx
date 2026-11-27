import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Appointment, AppointmentWithService, Service } from '../../lib/types';
import { formatTime24To12, safeFormat, toDateString } from '../../lib/format';

type Stats = {
  upcoming: number;
  pending: number;
  completed: number;
  activeServices: number;
};

export default function Overview() {
  const [stats, setStats] = useState<Stats>({
    upcoming: 0,
    pending: 0,
    completed: 0,
    activeServices: 0,
  });
  const [upcoming, setUpcoming] = useState<AppointmentWithService[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const today = toDateString(new Date());

      const [aRes, sRes] = await Promise.all([
        supabase
          .from('appointments')
          .select('*, service:services(id,name,duration_minutes,price)')
          .order('appointment_date', { ascending: true })
          .order('start_time', { ascending: true }),
        supabase.from('services').select('id,is_active'),
      ]);

      const appts = (aRes.data as AppointmentWithService[]) ?? [];
      const services = (sRes.data as Pick<Service, 'id' | 'is_active'>[]) ?? [];

      const upcomingList = appts.filter(
        (a) =>
          a.appointment_date >= today &&
          a.status !== 'cancelled' &&
          a.status !== 'completed'
      );
      const pending = appts.filter((a) => a.status === 'pending').length;
      const completed = appts.filter((a) => a.status === 'completed').length;
      const activeServices = services.filter((s) => s.is_active).length;

      if (alive) {
        setStats({
          upcoming: upcomingList.length,
          pending,
          completed,
          activeServices,
        });
        setUpcoming(upcomingList.slice(0, 6));
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">— Overview</p>
          <h1 className="display-md">Studio at a glance</h1>
        </div>
        <p className="text-sm text-ink-500">
          {safeFormat(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Upcoming" value={stats.upcoming} tone="dark" />
        <Stat label="Pending review" value={stats.pending} tone="accent" />
        <Stat label="Completed" value={stats.completed} />
        <Stat label="Active services" value={stats.activeServices} />
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-5 flex items-center justify-between border-b hairline">
          <div>
            <p className="font-display text-lg">Upcoming appointments</p>
            <p className="text-xs text-ink-500 mt-0.5">Next sessions on the schedule</p>
          </div>
          <a href="/admin/appointments" className="btn-ghost text-[12px]">
            View all
          </a>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 bg-ink-100/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : upcoming.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-500">
            No upcoming appointments yet.
          </div>
        ) : (
          <ul className="divide-y divide-ink-900/5">
            {upcoming.map((a) => (
              <li key={a.id} className="px-6 py-4 flex items-center gap-5">
                <div className="hidden sm:flex flex-col items-center w-14 shrink-0">
                  <span className="text-[10px] uppercase tracking-widest-2 text-ink-400">
                    {safeFormat(a.appointment_date, 'MMM')}
                  </span>
                  <span className="font-display text-2xl leading-none mt-0.5">
                    {safeFormat(a.appointment_date, 'd')}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{a.full_name}</p>
                  <p className="text-xs text-ink-500 mt-0.5 truncate">
                    {a.service?.name || 'Service'} ·{' '}
                    {formatTime24To12(a.start_time)} – {formatTime24To12(a.end_time)}
                  </p>
                </div>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: 'dark' | 'accent';
}) {
  return (
    <div
      className={`rounded-2xl p-5 border ${
        tone === 'dark'
          ? 'bg-ink-900 text-bone-50 border-ink-900'
          : tone === 'accent'
          ? 'bg-bone-100 border-ink-900/10'
          : 'bg-white border-ink-900/10'
      }`}
    >
      <p
        className={`text-[10px] uppercase tracking-widest-3 ${
          tone === 'dark' ? 'text-bone-100/60' : 'text-ink-400'
        }`}
      >
        {label}
      </p>
      <p className="font-display text-4xl mt-2 leading-none">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: Appointment['status'] }) {
  const map: Record<Appointment['status'], string> = {
    pending: 'bg-bone-200 text-ink-700',
    confirmed: 'bg-ink-900 text-bone-50',
    completed: 'bg-ink-100 text-ink-500',
    cancelled: 'bg-accent-rust/10 text-accent-rust',
  };
  return <span className={`badge ${map[status]}`}>{status}</span>;
}
