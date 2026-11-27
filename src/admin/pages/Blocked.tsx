import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { BlockedDate } from '../../lib/types';
import { safeFormat, toDateString } from '../../lib/format';

export default function BlockedPage() {
  const [items, setItems] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(toDateString(new Date()));
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('blocked_dates')
      .select('*')
      .order('blocked_date', { ascending: true });
    setItems((data as BlockedDate[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function add() {
    setSubmitting(true);
    setError(null);
    try {
      const { error: e } = await supabase
        .from('blocked_dates')
        .insert({
          blocked_date: date,
          reason: reason.trim() || null,
        });
      if (e) throw e;
      setReason('');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not block date.');
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(id: string) {
    setItems((prev) => prev.filter((b) => b.id !== id));
    const { error } = await supabase.from('blocked_dates').delete().eq('id', id);
    if (error) load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-2">— Blocked Dates</p>
        <h1 className="display-md">Days the studio is closed</h1>
        <p className="text-sm text-ink-500 mt-1">
          Add personal time, holidays, or studio closures. These dates won't be bookable.
        </p>
      </div>

      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-[180px_1fr_auto] gap-3 items-end">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="label">Reason (optional)</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Studio closed for travel"
              className="input"
            />
          </div>
          <button
            onClick={add}
            disabled={submitting || !date}
            className="btn-primary md:mt-0 disabled:opacity-50"
          >
            {submitting ? 'Blocking…' : 'Block date'}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-accent-rust">{error}</p>}
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b hairline">
          <p className="font-display text-lg">All blocked dates</p>
        </div>
        {loading ? (
          <div className="p-6 space-y-2">
            {[0, 1].map((i) => (
              <div key={i} className="h-12 bg-ink-100/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-500">
            No blocked dates yet.
          </div>
        ) : (
          <ul className="divide-y divide-ink-900/5">
            {items.map((b) => (
              <li key={b.id} className="px-6 py-4 flex items-center gap-4">
                <div className="hidden sm:flex flex-col items-center w-14 shrink-0">
                  <span className="text-[10px] uppercase tracking-widest-2 text-ink-400">
                    {safeFormat(b.blocked_date, 'MMM')}
                  </span>
                  <span className="font-display text-2xl leading-none mt-0.5">
                    {safeFormat(b.blocked_date, 'd')}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium">
                    {safeFormat(b.blocked_date, 'EEEE, MMMM d, yyyy')}
                  </p>
                  {b.reason && (
                    <p className="text-[12px] text-ink-500 mt-0.5">{b.reason}</p>
                  )}
                </div>
                <button
                  onClick={() => remove(b.id)}
                  className="text-[12px] text-ink-500 hover:text-accent-rust"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
