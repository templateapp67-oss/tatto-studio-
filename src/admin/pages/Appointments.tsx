import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type {
  Appointment,
  AppointmentStatus,
  AppointmentWithService,
} from '../../lib/types';
import { formatTime24To12, safeFormat } from '../../lib/format';

const STATUSES: AppointmentStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];

export default function Appointments() {
  const [items, setItems] = useState<AppointmentWithService[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AppointmentWithService | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('appointments')
      .select('*, service:services(id,name,duration_minutes,price)')
      .order('appointment_date', { ascending: false })
      .order('start_time', { ascending: false });
    setItems((data as AppointmentWithService[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return items.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          a.full_name.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q) ||
          (a.service?.name ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, filter, search]);

  async function setStatus(id: string, status: AppointmentStatus) {
    setItems((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    setSelected((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id);
    if (error) {
      // eslint-disable-next-line no-console
      console.error(error);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">— Appointments</p>
          <h1 className="display-md">All booking requests</h1>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, email…"
            className="input w-64"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <FilterPill label="All" active={filter === 'all'} onClick={() => setFilter('all')} count={items.length} />
        {STATUSES.map((s) => (
          <FilterPill
            key={s}
            label={cap(s)}
            active={filter === s}
            onClick={() => setFilter(s)}
            count={items.filter((i) => i.status === s).length}
          />
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-ink-100/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-ink-500">No appointments match.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-widest-2 text-ink-500 border-b hairline">
                  <th className="px-6 py-3 font-medium">Client</th>
                  <th className="px-6 py-3 font-medium">Service</th>
                  <th className="px-6 py-3 font-medium">When</th>
                  <th className="px-6 py-3 font-medium">Contact</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id} className="border-b border-ink-900/5 last:border-0 hover:bg-bone-100/40">
                    <td className="px-6 py-4">
                      <button onClick={() => setSelected(a)} className="text-left">
                        <p className="font-medium">{a.full_name}</p>
                        {a.notes && (
                          <p className="text-[11px] text-ink-400 truncate max-w-[220px]">
                            {a.notes}
                          </p>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-ink-700">{a.service?.name ?? '—'}</td>
                    <td className="px-6 py-4">
                      <p>{safeFormat(a.appointment_date, 'MMM d, yyyy')}</p>
                      <p className="text-[11px] text-ink-500">
                        {formatTime24To12(a.start_time)} – {formatTime24To12(a.end_time)}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-ink-700">
                      <p className="truncate max-w-[180px]">{a.email}</p>
                      <p className="text-[11px] text-ink-500">{a.phone}</p>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <StatusMenu value={a.status} onChange={(s) => setStatus(a.id, s)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <Drawer onClose={() => setSelected(null)}>
          <DetailView appt={selected} onStatus={(s) => setStatus(selected.id, s)} />
        </Drawer>
      )}
    </div>
  );
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function FilterPill({
  label,
  active,
  onClick,
  count,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium border transition-colors whitespace-nowrap ${
        active
          ? 'bg-ink-900 text-bone-50 border-ink-900'
          : 'bg-white text-ink-700 border-ink-900/10 hover:border-ink-900/30'
      }`}
    >
      {label}
      <span className={`text-[10px] ${active ? 'text-bone-100/70' : 'text-ink-400'}`}>
        {count}
      </span>
    </button>
  );
}

function StatusBadge({ status }: { status: AppointmentStatus }) {
  const map: Record<AppointmentStatus, string> = {
    pending: 'bg-bone-200 text-ink-700',
    confirmed: 'bg-ink-900 text-bone-50',
    completed: 'bg-ink-100 text-ink-500',
    cancelled: 'bg-accent-rust/10 text-accent-rust',
  };
  return <span className={`badge ${map[status]}`}>{status}</span>;
}

function StatusMenu({
  value,
  onChange,
}: {
  value: AppointmentStatus;
  onChange: (s: AppointmentStatus) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as AppointmentStatus)}
      className="rounded-full border border-ink-900/10 bg-white px-3 py-1.5 text-[12px] hover:border-ink-900/40 focus:outline-none focus:border-ink-900/40"
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          Set {cap(s)}
        </option>
      ))}
    </select>
  );
}

function Drawer({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-ink-950/40 animate-fade-in"
        onClick={onClose}
      />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-bone-50 shadow-lift animate-fade-up overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 h-9 w-9 rounded-full grid place-items-center border hairline hover:bg-white"
          aria-label="Close"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
        </button>
        {children}
      </div>
    </div>
  );
}

function DetailView({
  appt,
  onStatus,
}: {
  appt: AppointmentWithService;
  onStatus: (s: AppointmentStatus) => void;
}) {
  return (
    <div className="p-8">
      <p className="eyebrow mb-2">— Appointment</p>
      <h2 className="display-md text-balance">{appt.full_name}</h2>
      <div className="mt-2">
        <StatusBadge status={appt.status} />
      </div>

      <dl className="mt-8 space-y-3">
        <Row k="Service" v={appt.service?.name ?? '—'} />
        <Row k="Date" v={safeFormat(appt.appointment_date, 'EEEE, MMMM d, yyyy')} />
        <Row k="Time" v={`${formatTime24To12(appt.start_time)} – ${formatTime24To12(appt.end_time)}`} />
        <Row k="Email" v={appt.email} />
        <Row k="Phone" v={appt.phone} />
        <Row k="Requested" v={safeFormat(appt.created_at, 'MMM d, yyyy · h:mm a')} />
      </dl>

      {appt.notes && (
        <div className="mt-6">
          <p className="text-[11px] uppercase tracking-widest-2 text-ink-500">Notes</p>
          <p className="mt-2 text-sm text-ink-700 leading-relaxed rounded-lg bg-bone-100/60 p-4 border hairline">
            {appt.notes}
          </p>
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => onStatus(s)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
              appt.status === s
                ? 'bg-ink-900 text-bone-50 border-ink-900'
                : 'border-ink-900/10 hover:border-ink-900/40'
            }`}
          >
            {cap(s)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink-900/5 pb-2.5 last:border-0">
      <dt className="text-[11px] uppercase tracking-widest-2 text-ink-500">{k}</dt>
      <dd className="text-sm text-ink-900 text-right max-w-[60%] break-words">{v}</dd>
    </div>
  );
}

// silence ts unused
type _A = Appointment;
