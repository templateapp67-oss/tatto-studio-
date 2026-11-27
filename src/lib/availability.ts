import { addMinutes, isBefore, isEqual } from 'date-fns';
import type {
  Appointment,
  BlockedDate,
  BusinessHours,
  BusinessSettings,
  Service,
  Slot,
} from './types';
import { toDateString } from './format';

type GenerateArgs = {
  date: Date;
  service: Service;
  businessHours: BusinessHours[];
  blockedDates: BlockedDate[];
  appointments: Pick<Appointment, 'appointment_date' | 'start_time' | 'end_time' | 'status'>[];
  settings: BusinessSettings | null;
  now?: Date;
};

function parseTimeOnDate(date: Date, time: string): Date {
  const [hRaw, mRaw, sRaw] = time.split(':');
  const h = Number(hRaw ?? 0);
  const m = Number(mRaw ?? 0);
  const s = Number(sRaw ?? 0);
  const d = new Date(date);
  d.setHours(h, m, s || 0, 0);
  return d;
}

export function generateSlots(args: GenerateArgs): Slot[] {
  const {
    date,
    service,
    businessHours,
    blockedDates,
    appointments,
    settings,
    now = new Date(),
  } = args;

  if (!service || !service.duration_minutes) return [];

  const weekday = date.getDay();
  const day = businessHours.find((h) => h.weekday === weekday);
  if (!day || !day.is_open) return [];

  const dateKey = toDateString(date);
  if (blockedDates.some((b) => b.blocked_date === dateKey)) return [];

  const interval = settings?.slot_interval_minutes ?? 30;
  const noticeHours = settings?.booking_notice_hours ?? 24;
  const earliestAllowed = addMinutes(now, noticeHours * 60);

  const dayStart = parseTimeOnDate(date, day.start_time);
  const dayEnd = parseTimeOnDate(date, day.end_time);

  const existing = appointments
    .filter((a) => a.appointment_date === dateKey && a.status !== 'cancelled')
    .map((a) => ({
      start: parseTimeOnDate(date, a.start_time),
      end: parseTimeOnDate(date, a.end_time),
    }));

  const slots: Slot[] = [];
  let cursor = new Date(dayStart);

  while (true) {
    const slotEnd = addMinutes(cursor, service.duration_minutes);
    if (isBefore(dayEnd, slotEnd) && !isEqual(dayEnd, slotEnd)) break;

    if (!isBefore(cursor, earliestAllowed)) {
      const overlaps = existing.some(
        (e) => isBefore(cursor, e.end) && isBefore(e.start, slotEnd)
      );
      if (!overlaps) {
        slots.push({
          start: new Date(cursor),
          end: new Date(slotEnd),
          label: formatSlotLabel(cursor),
        });
      }
    }

    cursor = addMinutes(cursor, interval);
    if (slots.length > 200) break;
  }

  return slots;
}

function formatSlotLabel(d: Date): string {
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const period = hours >= 12 ? 'PM' : 'AM';
  const display = ((hours + 11) % 12) + 1;
  return `${display}:${String(minutes).padStart(2, '0')} ${period}`;
}
