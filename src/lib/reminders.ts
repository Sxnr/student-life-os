// Recordatorios con fecha y hora reales ("YYYY-MM-DDTHH:mm", hora local).
import type { Reminder, ReminderUrgency } from "../types";
import { localISODate } from "./dates";

const URGENCY_ORDER: ReminderUrgency[] = ["urgent", "soon", "normal"];

/** Convierte "YYYY-MM-DDTHH:mm" a Date en hora local (null si es inválido). */
export function parseDueAt(dueAt: string | undefined): Date | null {
  if (!dueAt) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(dueAt);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m.map(Number);
  const date = new Date(y, mo - 1, d, h, mi);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "Hoy · 14:00", "Mañana · 09:00", "Ayer · 18:30" o "vie 17 abr · 09:00". */
export function formatReminderDate(r: Reminder, now: Date = new Date()): string {
  const due = parseDueAt(r.dueAt);
  if (!due || !r.dueAt) return r.date;
  const day = r.dueAt.slice(0, 10);
  const time = r.dueAt.slice(11);
  if (day === localISODate(0, now)) return `Hoy · ${time}`;
  if (day === localISODate(1, now)) return `Mañana · ${time}`;
  if (day === localISODate(-1, now)) return `Ayer · ${time}`;
  const label = due.toLocaleDateString("es-CL", { weekday: "short", day: "numeric", month: "short" }).replace(/[.,]/g, "");
  return `${label} · ${time}`;
}

export function isOverdue(r: Reminder, now: Date = new Date()): boolean {
  const due = parseDueAt(r.dueAt);
  return !!due && due.getTime() < now.getTime();
}

/** Primero los que tienen fecha (los más cercanos arriba), luego los de texto libre por urgencia. */
export function sortReminders(reminders: Reminder[]): Reminder[] {
  return [...reminders].sort((a, b) => {
    const da = parseDueAt(a.dueAt)?.getTime();
    const db = parseDueAt(b.dueAt)?.getTime();
    if (da !== undefined && db !== undefined) return da - db;
    if (da !== undefined) return -1;
    if (db !== undefined) return 1;
    return URGENCY_ORDER.indexOf(a.urgency) - URGENCY_ORDER.indexOf(b.urgency);
  });
}

/** Une fecha ("YYYY-MM-DD") y hora ("HH:mm") del formulario. */
export function buildDueAt(date: string, time: string): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return undefined;
  return `${date}T${/^\d{2}:\d{2}$/.test(time) ? time : "09:00"}`;
}
