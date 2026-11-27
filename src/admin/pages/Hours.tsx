import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { BusinessHours } from '../../lib/types';
import { WEEKDAYS } from '../../lib/format';

export default function HoursPage() {
  const [rows, setRows] = useState<BusinessHours[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('business_hours')
      .select('*')
      .order('weekday', { ascending: true });
    let h = (data as BusinessHours[]) ?? [];
    // Defensive: if missing rows, create defaults locally; saving will upsert
    if (h.length < 7) {
      const existing = new Map(h.map((r) => [r.weekday, r]));
      h = Array.from({ length: 7 }, (_, i) =>
        existing.get(i) ?? {
          id: `temp-${i}`,
          weekday: i,
          is_open: i >= 2 && i <= 6,
          start_time: '11:00:00',
          end_time: '19:00:00',
        }
      );
    }
    setRows(h);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function saveRow(row: BusinessHours) {
    setSavingId(row.id);
    const isTemp = row.id.startsWith('temp-');
    try {
      if (isTemp) {
        const { data, error } = await supabase
          .from('business_hours')
          .insert({
            weekday: row.weekday,
            is_open: row.is_open,
            start_time: row.start_time,
            end_time: row.end_time,
          })
          .select()
          .maybeSingle();
        if (error) throw error;
        if (data) {
          setRows((prev) => prev.map((r) => (r.id === row.id ? (data as BusinessHours) : r)));
        }
      } else {
        const { error } = await supabase
          .from('business_hours')
          .update({
            is_open: row.is_open,
            start_time: row.start_time,
            end_time: row.end_time,
          })
          .eq('id', row.id);
        if (error) throw error;
      }
      setSavedAt(Date.now());
    } finally {
      setSavingId(null);
    }
  }

  function patch(weekday: number, p: Partial<BusinessHours>) {
    setRows((prev) => prev.map((r) => (r.weekday === weekday ? { ...r, ...p } : r)));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">— Business Hours</p>
          <h1 className="display-md">Weekly schedule</h1>
          <p className="text-sm text-ink-500 mt-1">
            These hours control the time slots clients can book.
          </p>
        </div>
        {savedAt && (
          <p className="text-[11px] text-ink-400 uppercase tracking-widest-2">Saved</p>
        )}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-2">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-12 bg-ink-100/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-ink-900/5">
            {rows.map((r) => (
              <li key={r.weekday} className="px-6 py-4 flex flex-col md:flex-row md:items-center gap-4">
                <p className="w-32 font-display text-lg">{WEEKDAYS[r.weekday]}</p>
                <div className="flex items-center gap-2">
                  <Toggle
                    checked={r.is_open}
                    onChange={(v) => patch(r.weekday, { is_open: v })}
                  />
                  <span className="text-[12px] text-ink-500">
                    {r.is_open ? 'Open' : 'Closed'}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-1">
                  <TimeField
                    value={r.start_time}
                    onChange={(v) => patch(r.weekday, { start_time: v })}
                    disabled={!r.is_open}
                  />
                  <span className="text-ink-300">—</span>
                  <TimeField
                    value={r.end_time}
                    onChange={(v) => patch(r.weekday, { end_time: v })}
                    disabled={!r.is_open}
                  />
                </div>
                <button
                  onClick={() => saveRow(r)}
                  disabled={savingId === r.id}
                  className="btn-secondary py-2 px-4 text-[12px] disabled:opacity-50"
                >
                  {savingId === r.id ? 'Saving…' : 'Save'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function TimeField({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  // value is HH:MM:SS; <input type="time"> works with HH:MM
  const hhmm = value?.slice(0, 5) ?? '09:00';
  return (
    <input
      type="time"
      value={hhmm}
      disabled={disabled}
      onChange={(e) => onChange(`${e.target.value}:00`)}
      className="input py-2 px-3 text-sm w-28 disabled:opacity-50"
    />
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="inline-flex items-center"
    >
      <span
        className={`relative inline-flex h-6 w-10 items-center rounded-full transition-colors ${
          checked ? 'bg-ink-900' : 'bg-ink-200'
        }`}
      >
        <span
          className={`absolute h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </span>
    </button>
  );
}
