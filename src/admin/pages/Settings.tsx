import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { BusinessSettings } from '../../lib/types';

type Draft = {
  id?: string;
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  slot_interval_minutes: number;
  booking_notice_hours: number;
};

const empty: Draft = {
  business_name: '',
  business_email: '',
  business_phone: '',
  business_address: '',
  slot_interval_minutes: 30,
  booking_notice_hours: 24,
};

export default function SettingsPage() {
  const [draft, setDraft] = useState<Draft>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('business_settings')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (data) {
        const s = data as BusinessSettings;
        setDraft({
          id: s.id,
          business_name: s.business_name ?? '',
          business_email: s.business_email ?? '',
          business_phone: s.business_phone ?? '',
          business_address: s.business_address ?? '',
          slot_interval_minutes: s.slot_interval_minutes ?? 30,
          booking_notice_hours: s.booking_notice_hours ?? 24,
        });
      }
      setLoading(false);
    })();
  }, []);

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const payload = {
        business_name: draft.business_name.trim() || null,
        business_email: draft.business_email.trim() || null,
        business_phone: draft.business_phone.trim() || null,
        business_address: draft.business_address.trim() || null,
        slot_interval_minutes: Number(draft.slot_interval_minutes) || 30,
        booking_notice_hours: Number(draft.booking_notice_hours) || 0,
      };
      if (draft.id) {
        const { error: e } = await supabase
          .from('business_settings')
          .update(payload)
          .eq('id', draft.id);
        if (e) throw e;
      } else {
        const { data, error: e } = await supabase
          .from('business_settings')
          .insert(payload)
          .select()
          .maybeSingle();
        if (e) throw e;
        if (data) setDraft((d) => ({ ...d, id: (data as BusinessSettings).id }));
      }
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2200);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="eyebrow mb-2">— Business Settings</p>
        <h1 className="display-md">Studio profile & booking rules</h1>
        <p className="text-sm text-ink-500 mt-1">
          These fields appear across the public site and shape availability rules.
        </p>
      </div>

      {loading ? (
        <div className="card p-6 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 bg-ink-100/60 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="card p-6 md:p-8 space-y-5">
            <p className="font-display text-lg">Studio profile</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="label">Studio name</label>
                <input
                  className="input"
                  value={draft.business_name}
                  onChange={(e) =>
                    setDraft({ ...draft, business_name: e.target.value })
                  }
                  placeholder="Ink Atelier"
                />
              </div>
              <div>
                <label className="label">Studio email</label>
                <input
                  className="input"
                  type="email"
                  value={draft.business_email}
                  onChange={(e) =>
                    setDraft({ ...draft, business_email: e.target.value })
                  }
                  placeholder="studio@inkatelier.com"
                />
              </div>
              <div>
                <label className="label">Studio phone</label>
                <input
                  className="input"
                  value={draft.business_phone}
                  onChange={(e) =>
                    setDraft({ ...draft, business_phone: e.target.value })
                  }
                  placeholder="(555) 123-4567"
                />
              </div>
              <div className="md:col-span-2">
                <label className="label">Studio address</label>
                <input
                  className="input"
                  value={draft.business_address}
                  onChange={(e) =>
                    setDraft({ ...draft, business_address: e.target.value })
                  }
                  placeholder="123 Studio St, Portland, OR"
                />
              </div>
            </div>
          </div>

          <div className="card p-6 md:p-8 space-y-5">
            <p className="font-display text-lg">Booking rules</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="label">Slot interval (minutes)</label>
                <input
                  className="input"
                  type="number"
                  min={5}
                  step={5}
                  value={draft.slot_interval_minutes}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      slot_interval_minutes: Number(e.target.value),
                    })
                  }
                />
                <p className="text-[12px] text-ink-500 mt-1.5">
                  The spacing between available start times.
                </p>
              </div>
              <div>
                <label className="label">Booking notice (hours)</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  step={1}
                  value={draft.booking_notice_hours}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      booking_notice_hours: Number(e.target.value),
                    })
                  }
                />
                <p className="text-[12px] text-ink-500 mt-1.5">
                  Minimum hours of advance notice required to book.
                </p>
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-accent-rust">{error}</p>}

          <div className="flex items-center justify-end gap-3">
            {saved && (
              <span className="text-[12px] text-ink-500 uppercase tracking-widest-2">
                Saved
              </span>
            )}
            <button
              onClick={save}
              disabled={saving}
              className="btn-primary disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
