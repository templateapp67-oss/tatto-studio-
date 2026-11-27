import { useEffect, useMemo, useState } from 'react';
import { addDays, isSameDay } from 'date-fns';
import { supabase } from '../../lib/supabase';
import type {
  BlockedDate,
  BusinessHours,
  BusinessSettings,
  Service,
  Slot,
} from '../../lib/types';
import { generateSlots } from '../../lib/availability';
import {
  formatDuration,
  formatPrice,
  formatTime24To12,
  safeFormat,
  toDateString,
  toTimeString,
  WEEKDAYS,
} from '../../lib/format';
import { IMAGES, serviceImage } from '../../lib/images';

type Props = {
  initialService?: Service | null;
  onConsumeInitial?: () => void;
  settings: BusinessSettings | null;
};

type Step = 1 | 2 | 3 | 4;

export function Booking({ initialService, onConsumeInitial, settings }: Props) {
  const [step, setStep] = useState<Step>(1);
  const [services, setServices] = useState<Service[]>([]);
  const [businessHours, setBusinessHours] = useState<BusinessHours[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);

  const [service, setService] = useState<Service | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // load shared data
  useEffect(() => {
    (async () => {
      const [s, h, b] = await Promise.all([
        supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: true }),
        supabase.from('business_hours').select('*').order('weekday'),
        supabase.from('blocked_dates').select('*'),
      ]);
      setServices((s.data as Service[]) ?? []);
      setBusinessHours((h.data as BusinessHours[]) ?? []);
      setBlockedDates((b.data as BlockedDate[]) ?? []);
    })();
  }, []);

  // accept initialService from outside (e.g., clicking Book on a service card)
  useEffect(() => {
    if (initialService) {
      setService(initialService);
      setStep(2);
      onConsumeInitial?.();
      const el = document.getElementById('booking');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialService]);

  // load existing appointments for the selected date to compute availability
  const [dayAppointments, setDayAppointments] = useState<
    Array<{ appointment_date: string; start_time: string; end_time: string; status: string }>
  >([]);

  useEffect(() => {
    if (!date) {
      setDayAppointments([]);
      return;
    }
    const dateKey = toDateString(date);
    (async () => {
      const { data } = await supabase
        .from('appointments')
        .select('appointment_date,start_time,end_time,status')
        .eq('appointment_date', dateKey);
      setDayAppointments(
        (data as Array<{
          appointment_date: string;
          start_time: string;
          end_time: string;
          status: string;
        }>) ?? []
      );
    })();
  }, [date]);

  const slots: Slot[] = useMemo(() => {
    if (!date || !service) return [];
    return generateSlots({
      date,
      service,
      businessHours,
      blockedDates,
      appointments: dayAppointments as never,
      settings,
    });
  }, [date, service, businessHours, blockedDates, dayAppointments, settings]);

  const upcomingDays = useMemo(() => buildDayStrip(28, businessHours, blockedDates), [
    businessHours,
    blockedDates,
  ]);

  const canSubmit =
    !!service &&
    !!date &&
    !!slot &&
    form.full_name.trim().length > 1 &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.phone.trim().length >= 6;

  async function handleSubmit() {
    if (!canSubmit || !service || !slot) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service_id: service.id,
        appointment_date: toDateString(slot.start),
        start_time: toTimeString(slot.start),
        end_time: toTimeString(slot.end),
        status: 'pending' as const,
        notes: form.notes.trim() || null,
      };
      const { error } = await supabase.from('appointments').insert(payload);
      if (error) throw error;
      setStep(4);
      window.scrollTo({ top: document.getElementById('booking')?.offsetTop ?? 0, behavior: 'smooth' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="booking" className="relative py-24 md:py-32 bg-bone-50">
      <div className="container-page">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <p className="eyebrow mb-4">— Reserve your appointment</p>
            <h2 className="display-lg text-balance">
              Schedule your <span className="italic font-light">tattoo session.</span>
            </h2>
          </div>
          <p className="text-ink-500 max-w-sm text-sm leading-relaxed">
            Choose a service, find a time that works, and share a few details.
            We'll confirm by email within one business day.
          </p>
        </div>

        <div className="grid grid-cols-12 gap-6 lg:gap-8">
          <div className="col-span-12 lg:col-span-8">
            <div className="card overflow-hidden">
              <Stepper step={step} />

              <div className="p-6 md:p-10">
                {step === 1 && (
                  <StepService
                    services={services}
                    selected={service}
                    onSelect={(s) => {
                      setService(s);
                      setStep(2);
                    }}
                  />
                )}
                {step === 2 && service && (
                  <StepDateTime
                    service={service}
                    date={date}
                    setDate={(d) => {
                      setDate(d);
                      setSlot(null);
                    }}
                    slot={slot}
                    setSlot={setSlot}
                    upcomingDays={upcomingDays}
                    slots={slots}
                    onBack={() => setStep(1)}
                    onContinue={() => setStep(3)}
                  />
                )}
                {step === 3 && service && slot && (
                  <StepDetails
                    form={form}
                    setForm={setForm}
                    onBack={() => setStep(2)}
                    onSubmit={handleSubmit}
                    canSubmit={canSubmit}
                    submitting={submitting}
                    submitError={submitError}
                  />
                )}
                {step === 4 && service && slot && (
                  <Success
                    service={service}
                    date={date!}
                    slot={slot}
                    form={form}
                    studioEmail={settings?.business_email}
                    onReset={() => {
                      setStep(1);
                      setService(null);
                      setDate(null);
                      setSlot(null);
                      setForm({ full_name: '', email: '', phone: '', notes: '' });
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          <aside className="col-span-12 lg:col-span-4">
            <Summary
              service={service}
              date={date}
              slot={slot}
              settings={settings}
            />
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ---------- subcomponents ---------- */

function Stepper({ step }: { step: Step }) {
  const items = [
    { n: 1, label: 'Service' },
    { n: 2, label: 'Date & time' },
    { n: 3, label: 'Your details' },
    { n: 4, label: 'Confirmed' },
  ];
  return (
    <div className="border-b hairline bg-bone-100/40 px-6 md:px-10 py-5">
      <ol className="flex items-center gap-2 md:gap-5 overflow-x-auto no-scrollbar">
        {items.map((it, idx) => {
          const active = step === it.n;
          const done = step > it.n;
          return (
            <li key={it.n} className="flex items-center gap-2 md:gap-5 shrink-0">
              <div className="flex items-center gap-3">
                <span
                  className={`grid place-items-center h-7 w-7 rounded-full text-[11px] font-medium border transition-colors ${
                    active
                      ? 'bg-ink-900 text-bone-50 border-ink-900'
                      : done
                      ? 'bg-ink-900 text-bone-50 border-ink-900'
                      : 'bg-white text-ink-500 border-ink-900/15'
                  }`}
                >
                  {done ? <Check /> : it.n}
                </span>
                <span
                  className={`text-[12px] uppercase tracking-widest-2 ${
                    active ? 'text-ink-900' : 'text-ink-500'
                  }`}
                >
                  {it.label}
                </span>
              </div>
              {idx < items.length - 1 && (
                <span className="hidden md:inline-block h-px w-10 bg-ink-900/15" />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function StepService({
  services,
  selected,
  onSelect,
}: {
  services: Service[];
  selected: Service | null;
  onSelect: (s: Service) => void;
}) {
  if (services.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="font-display text-xl text-ink-700">No services available right now.</p>
        <p className="mt-2 text-sm text-ink-500">Please check back soon.</p>
      </div>
    );
  }
  return (
    <div className="animate-fade-in">
      <h3 className="display-md mb-2">Select a service</h3>
      <p className="text-ink-500 text-sm mb-8">
        Custom and consultation-based work. Choose what fits your idea.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {services.map((s) => {
          const isActive = selected?.id === s.id;
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s)}
              className={`group relative text-left rounded-xl border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft ${
                isActive
                  ? 'border-ink-900 bg-ink-900 text-bone-50'
                  : 'border-ink-900/10 bg-white hover:border-ink-900/30'
              }`}
            >
              <div className="flex gap-4">
                <div className="h-16 w-16 shrink-0 rounded-lg overflow-hidden">
                  <img
                    src={serviceImage(s.name)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-display text-lg leading-tight">{s.name}</p>
                    <p className="font-display text-lg whitespace-nowrap">
                      {formatPrice(s.price)}
                    </p>
                  </div>
                  <p
                    className={`mt-1 text-xs uppercase tracking-widest-2 ${
                      isActive ? 'text-bone-100/70' : 'text-ink-400'
                    }`}
                  >
                    {formatDuration(s.duration_minutes)}
                  </p>
                  {s.description && (
                    <p
                      className={`mt-2 text-sm line-clamp-2 ${
                        isActive ? 'text-bone-100/70' : 'text-ink-600'
                      }`}
                    >
                      {s.description}
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

type DayCell = { date: Date; available: boolean };

function buildDayStrip(
  count: number,
  hours: BusinessHours[],
  blocked: BlockedDate[]
): DayCell[] {
  const out: DayCell[] = [];
  const blockedSet = new Set(blocked.map((b) => b.blocked_date));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < count; i++) {
    const d = addDays(today, i);
    const weekday = d.getDay();
    const wh = hours.find((h) => h.weekday === weekday);
    const open = wh?.is_open ?? false;
    const blockedToday = blockedSet.has(toDateString(d));
    out.push({ date: d, available: open && !blockedToday });
  }
  return out;
}

function StepDateTime({
  service,
  date,
  setDate,
  slot,
  setSlot,
  upcomingDays,
  slots,
  onBack,
  onContinue,
}: {
  service: Service;
  date: Date | null;
  setDate: (d: Date) => void;
  slot: Slot | null;
  setSlot: (s: Slot) => void;
  upcomingDays: DayCell[];
  slots: Slot[];
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <div className="animate-fade-in">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          <h3 className="display-md">Choose a date</h3>
          <p className="text-ink-500 text-sm mt-1">
            {service.name} · {formatDuration(service.duration_minutes)}
          </p>
        </div>
        <button onClick={onBack} className="btn-ghost text-[12px]">
          ← Change service
        </button>
      </div>

      <div className="mt-6 -mx-2 overflow-x-auto no-scrollbar marquee-mask">
        <div className="flex gap-2 px-2 py-1">
          {upcomingDays.map(({ date: d, available }) => {
            const selected = date && isSameDay(d, date);
            const weekday = WEEKDAYS[d.getDay()].slice(0, 3).toUpperCase();
            return (
              <button
                key={d.toISOString()}
                disabled={!available}
                onClick={() => setDate(d)}
                className={`flex flex-col items-center min-w-[68px] rounded-xl border px-3 py-3 transition-all ${
                  selected
                    ? 'bg-ink-900 text-bone-50 border-ink-900'
                    : available
                    ? 'bg-white border-ink-900/10 hover:border-ink-900/30 text-ink-900'
                    : 'bg-bone-100 border-ink-900/5 text-ink-300 cursor-not-allowed'
                }`}
              >
                <span className="text-[10px] tracking-widest-2">{weekday}</span>
                <span className="font-display text-2xl leading-none mt-1">
                  {d.getDate()}
                </span>
                <span className="text-[10px] mt-1 opacity-70">
                  {safeFormat(d, 'MMM')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        <h4 className="text-[12px] tracking-widest-2 uppercase text-ink-500 mb-3">
          Available times
        </h4>
        {!date ? (
          <div className="rounded-xl border-2 border-dashed border-ink-900/10 p-8 text-center text-sm text-ink-500">
            Select a date to view available time slots.
          </div>
        ) : slots.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-ink-900/10 p-8 text-center text-sm text-ink-500">
            No availability on this date. Try another day.
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {slots.map((s) => {
              const isActive = slot && s.start.getTime() === slot.start.getTime();
              return (
                <button
                  key={s.start.toISOString()}
                  onClick={() => setSlot(s)}
                  className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-ink-900 text-bone-50 border-ink-900'
                      : 'bg-white border-ink-900/10 hover:border-ink-900/40 hover:-translate-y-0.5'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-10 flex items-center justify-between">
        <button onClick={onBack} className="btn-secondary">
          Back
        </button>
        <button
          onClick={onContinue}
          disabled={!slot}
          className="btn-primary disabled:opacity-40 disabled:hover:translate-y-0"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

function StepDetails({
  form,
  setForm,
  onBack,
  onSubmit,
  canSubmit,
  submitting,
  submitError,
}: {
  form: { full_name: string; email: string; phone: string; notes: string };
  setForm: (f: { full_name: string; email: string; phone: string; notes: string }) => void;
  onBack: () => void;
  onSubmit: () => void;
  canSubmit: boolean;
  submitting: boolean;
  submitError: string | null;
}) {
  return (
    <div className="animate-fade-in">
      <h3 className="display-md mb-1">Your details</h3>
      <p className="text-ink-500 text-sm mb-8">
        We'll send confirmation and aftercare information to your email.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label className="label">Full name</label>
          <input
            className="input"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            placeholder="Alex Carter"
          />
        </div>
        <div>
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="alex@email.com"
          />
        </div>
        <div>
          <label className="label">Phone</label>
          <input
            className="input"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="(555) 123-4567"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Notes — design idea, references, placement</label>
          <textarea
            className="input min-h-[120px] resize-y"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="A few words about the artwork you have in mind..."
          />
        </div>
      </div>

      {submitError && (
        <div className="mt-6 rounded-lg border border-accent-rust/30 bg-accent-rust/5 px-4 py-3 text-sm text-accent-rust">
          {submitError}
        </div>
      )}

      <div className="mt-10 flex items-center justify-between">
        <button onClick={onBack} className="btn-secondary" disabled={submitting}>
          Back
        </button>
        <button
          onClick={onSubmit}
          disabled={!canSubmit || submitting}
          className="btn-primary disabled:opacity-40 disabled:hover:translate-y-0"
        >
          {submitting ? 'Reserving…' : 'Confirm request'}
        </button>
      </div>
    </div>
  );
}

function Success({
  service,
  date,
  slot,
  form,
  studioEmail,
  onReset,
}: {
  service: Service;
  date: Date;
  slot: Slot;
  form: { full_name: string; email: string; phone: string; notes: string };
  studioEmail: string | null | undefined;
  onReset: () => void;
}) {
  return (
    <div className="animate-fade-in text-center py-8">
      <div className="mx-auto h-16 w-16 rounded-full bg-ink-900 text-bone-50 grid place-items-center animate-scale-in">
        <Check />
      </div>
      <h3 className="display-md mt-6">Appointment request received.</h3>
      <p className="text-ink-500 mt-2 text-sm max-w-md mx-auto">
        Thank you, {form.full_name.split(' ')[0]}. We'll confirm by email within one
        business day. Please look out for a message from
        {studioEmail ? ` ${studioEmail}` : ' our studio'}.
      </p>

      <div className="mt-10 mx-auto max-w-md text-left rounded-xl border hairline bg-bone-100/40 p-5">
        <dl className="space-y-2.5 text-sm">
          <Row k="Service" v={service.name} />
          <Row k="Duration" v={formatDuration(service.duration_minutes)} />
          <Row k="Date" v={safeFormat(date, 'EEEE, MMMM d, yyyy')} />
          <Row k="Time" v={slot.label} />
          <Row k="Name" v={form.full_name} />
          <Row k="Email" v={form.email} />
          <Row k="Phone" v={form.phone} />
        </dl>
      </div>

      <button onClick={onReset} className="btn-secondary mt-8">
        Book another session
      </button>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-ink-900/5 pb-2 last:border-0 last:pb-0">
      <dt className="text-[11px] uppercase tracking-widest-2 text-ink-500">{k}</dt>
      <dd className="text-ink-900 font-medium">{v}</dd>
    </div>
  );
}

function Summary({
  service,
  date,
  slot,
  settings,
}: {
  service: Service | null;
  date: Date | null;
  slot: Slot | null;
  settings: BusinessSettings | null;
}) {
  return (
    <div className="sticky top-24 space-y-4">
      <div className="card overflow-hidden">
        <div className="relative h-40">
          <img
            src={service ? serviceImage(service.name) : IMAGES.studioInterior}
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-4 text-bone-50">
            <p className="text-[11px] uppercase tracking-widest-2 opacity-70">
              Your appointment
            </p>
            <p className="font-display text-xl mt-1">
              {service?.name ?? 'Pending selection'}
            </p>
          </div>
        </div>
        <dl className="p-5 space-y-3 text-sm">
          <SummaryRow
            k="Date"
            v={date ? safeFormat(date, 'EEEE, MMM d') : 'Pick a date'}
          />
          <SummaryRow k="Time" v={slot ? slot.label : 'Pick a time'} />
          <SummaryRow
            k="Duration"
            v={service ? formatDuration(service.duration_minutes) : '—'}
          />
          <SummaryRow k="Price" v={service ? formatPrice(service.price) : '—'} />
        </dl>
      </div>

      <div className="card p-5">
        <p className="text-[11px] uppercase tracking-widest-2 text-ink-500">
          Studio
        </p>
        <p className="font-display text-lg mt-1">
          {settings?.business_name || 'Ink Atelier'}
        </p>
        {settings?.business_address && (
          <p className="mt-2 text-sm text-ink-600 leading-relaxed">
            {settings.business_address}
          </p>
        )}
        <div className="mt-4 space-y-1 text-sm text-ink-600">
          {settings?.business_phone && <p>{settings.business_phone}</p>}
          {settings?.business_email && <p>{settings.business_email}</p>}
        </div>
        {settings?.booking_notice_hours ? (
          <p className="mt-4 text-[12px] text-ink-400 leading-relaxed">
            Bookings require {settings.booking_notice_hours} hours notice. Your
            request will be reviewed and confirmed by the studio.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function SummaryRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] uppercase tracking-widest-2 text-ink-500">{k}</span>
      <span className="text-ink-900 font-medium">{v}</span>
    </div>
  );
}

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path
        d="M2.5 7.5l3 3 6-7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _formatTimeAlias = formatTime24To12;
