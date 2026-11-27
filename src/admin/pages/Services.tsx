import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Service } from '../../lib/types';
import { formatDuration, formatPrice } from '../../lib/format';

type Draft = {
  id?: string;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
};

const emptyDraft: Draft = {
  name: '',
  description: '',
  duration_minutes: 60,
  price: 100,
  is_active: true,
};

export default function ServicesPage() {
  const [items, setItems] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: true });
    setItems((data as Service[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: editing.name.trim(),
        description: editing.description.trim() || null,
        duration_minutes: Number(editing.duration_minutes) || 0,
        price: editing.price === null ? null : Number(editing.price),
        is_active: editing.is_active,
      };
      if (editing.id) {
        const { error: e } = await supabase
          .from('services')
          .update(payload)
          .eq('id', editing.id);
        if (e) throw e;
      } else {
        const { error: e } = await supabase.from('services').insert(payload);
        if (e) throw e;
      }
      setEditing(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save service.');
    } finally {
      setSaving(false);
    }
  }

  async function toggle(id: string, is_active: boolean) {
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, is_active } : s)));
    const { error: e } = await supabase
      .from('services')
      .update({ is_active })
      .eq('id', id);
    if (e) load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">— Services</p>
          <h1 className="display-md">Manage services</h1>
          <p className="text-sm text-ink-500 mt-1">
            Active services appear on the public booking flow.
          </p>
        </div>
        <button
          onClick={() => setEditing({ ...emptyDraft })}
          className="btn-primary"
        >
          + Add service
        </button>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 bg-ink-100/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-xl text-ink-700">No services yet</p>
            <p className="text-sm text-ink-500 mt-1">Add a service to start booking.</p>
            <button
              onClick={() => setEditing({ ...emptyDraft })}
              className="btn-primary mt-6"
            >
              Add your first service
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-ink-900/5">
            {items.map((s) => (
              <li key={s.id} className="px-6 py-4 flex flex-col md:flex-row md:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{s.name}</p>
                    {!s.is_active && (
                      <span className="badge bg-ink-100 text-ink-500">Inactive</span>
                    )}
                  </div>
                  {s.description && (
                    <p className="text-[12px] text-ink-500 mt-1 line-clamp-1">
                      {s.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <span className="text-ink-700">
                    {formatDuration(s.duration_minutes)}
                  </span>
                  <span className="font-display text-lg">{formatPrice(s.price)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Toggle
                    checked={s.is_active}
                    onChange={(v) => toggle(s.id, v)}
                    label={s.is_active ? 'Active' : 'Inactive'}
                  />
                  <button
                    onClick={() =>
                      setEditing({
                        id: s.id,
                        name: s.name,
                        description: s.description ?? '',
                        duration_minutes: s.duration_minutes,
                        price: s.price ?? 0,
                        is_active: s.is_active,
                      })
                    }
                    className="btn-secondary py-2 px-4 text-[12px]"
                  >
                    Edit
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {editing && (
        <Modal onClose={() => setEditing(null)}>
          <div className="p-8 max-w-lg w-full">
            <p className="eyebrow mb-2">— {editing.id ? 'Edit service' : 'New service'}</p>
            <h2 className="display-md">
              {editing.id ? editing.name || 'Edit service' : 'Add a service'}
            </h2>

            <div className="mt-6 space-y-4">
              <div>
                <label className="label">Name</label>
                <input
                  className="input"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="Custom Tattoo Session"
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  className="input min-h-[100px] resize-y"
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  placeholder="A short, client-friendly description…"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Duration (min)</label>
                  <input
                    className="input"
                    type="number"
                    min={15}
                    step={15}
                    value={editing.duration_minutes}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        duration_minutes: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="label">Price (USD)</label>
                  <input
                    className="input"
                    type="number"
                    min={0}
                    step={10}
                    value={editing.price}
                    onChange={(e) =>
                      setEditing({ ...editing, price: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border hairline px-4 py-3">
                <div>
                  <p className="text-sm font-medium">Active</p>
                  <p className="text-[12px] text-ink-500">
                    Visible to clients on the public booking flow.
                  </p>
                </div>
                <Toggle
                  checked={editing.is_active}
                  onChange={(v) => setEditing({ ...editing, is_active: v })}
                />
              </div>
            </div>

            {error && (
              <p className="mt-4 text-sm text-accent-rust">{error}</p>
            )}

            <div className="mt-8 flex items-center justify-end gap-3">
              <button onClick={() => setEditing(null)} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={save}
                disabled={saving || !editing.name.trim()}
                className="btn-primary disabled:opacity-40"
              >
                {saving ? 'Saving…' : editing.id ? 'Save changes' : 'Create service'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2"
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
      {label && <span className="text-[12px] text-ink-600">{label}</span>}
    </button>
  );
}

function Modal({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-ink-950/40 animate-fade-in" onClick={onClose} />
      <div className="relative card w-full max-w-xl animate-scale-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 h-9 w-9 rounded-full grid place-items-center border hairline hover:bg-bone-100"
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
