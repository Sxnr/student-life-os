// Exportación a calendario (.ics, RFC 5545) y enlaces de Google Calendar.
import type { CalendarEvent, Reminder, Task, TimetableSlot } from "../types";
import { parseDueAt } from "./reminders";
import { localISODate } from "./dates";

const DAY_INDEX = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 } as const;
type DayKey = keyof typeof DAY_INDEX;
const RRULE_DAY: Record<DayKey, string> = { Mon: "MO", Tue: "TU", Wed: "WE", Thu: "TH", Fri: "FR", Sat: "SA" };

/** Escapa texto según RFC 5545 (\, ; , y saltos de línea). */
export function escapeText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Corta líneas largas a 75 octetos (las continuaciones empiezan con espacio). */
export function foldLine(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const ch of line) {
    const len = new TextEncoder().encode(ch).length;
    const limit = parts.length === 0 ? 75 : 74; // el espacio inicial cuenta
    if (size + len > limit) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += ch;
    size += len;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

const compactDate = (iso: string) => iso.replace(/-/g, "");
const compactTime = (hhmm: string) => `${hhmm.replace(":", "")}00`;

function nextDay(iso: string): string {
  return localISODate(1, new Date(`${iso}T12:00`));
}

/** Primera fecha >= `from` que cae en `day`. */
function firstOccurrence(from: Date, day: DayKey): string {
  const offset = (DAY_INDEX[day] - from.getDay() + 7) % 7;
  return localISODate(offset, from);
}

function stamp(now: Date): string {
  return now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export interface CalendarExport {
  tasks?: Task[];
  events?: CalendarEvent[];
  /** Solo se exportan los que tienen fecha y hora reales (dueAt). */
  reminders?: Reminder[];
  timetable?: TimetableSlot[];
  /** Hasta cuándo se repiten las clases ('YYYY-MM-DD'). */
  semesterEnd?: string;
  now?: Date;
}

export function buildCalendar({ tasks = [], events = [], reminders = [], timetable = [], semesterEnd, now = new Date() }: CalendarExport): string {
  const dtstamp = stamp(now);
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Student Life OS//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Student Life OS",
  ];

  const allDay = (uid: string, date: string, summary: string, description?: string) => {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${uid}@student-life-os`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${compactDate(date)}`,
      `DTEND;VALUE=DATE:${compactDate(nextDay(date))}`,
      `SUMMARY:${escapeText(summary)}`,
    );
    if (description) lines.push(`DESCRIPTION:${escapeText(description)}`);
    lines.push("END:VEVENT");
  };

  for (const t of tasks) {
    if (!t.due || t.status === "done") continue;
    allDay(`task-${t.id}`, t.due, `📌 ${t.name}`, t.subject ? `Entrega · ${t.subject}` : "Entrega");
  }
  for (const e of events) {
    if (!e.date) continue;
    allDay(`event-${e.id}`, e.date, e.title, e.description);
  }

  for (const r of reminders) {
    const due = parseDueAt(r.dueAt);
    if (!due || !r.dueAt) continue;
    const end = new Date(due.getTime() + 15 * 60 * 1000);
    const endLocal = `${localISODate(0, end)}T${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`;
    const fmt = (v: string) => `${compactDate(v.slice(0, 10))}T${compactTime(v.slice(11))}`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:reminder-${r.id}@student-life-os`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART:${fmt(r.dueAt)}`,
      `DTEND:${fmt(endLocal)}`,
      `SUMMARY:${escapeText(`🔔 ${r.title}`)}`,
      "CATEGORIES:Recordatorios",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(r.title)}`,
      "TRIGGER:-PT10M",
      "END:VALARM",
      "END:VEVENT",
    );
  }

  if (semesterEnd) {
    const until = `${compactDate(semesterEnd)}T235959`;
    for (const slot of timetable) {
      for (const day of Object.keys(DAY_INDEX) as DayKey[]) {
        const subject = slot[day]?.trim();
        if (!subject) continue;
        const date = compactDate(firstOccurrence(now, day));
        // Hora "flotante" (sin zona): el calendario la interpreta en tu hora local
        lines.push(
          "BEGIN:VEVENT",
          `UID:class-${slot.id}-${day}@student-life-os`,
          `DTSTAMP:${dtstamp}`,
          `DTSTART:${date}T${compactTime(slot.start)}`,
          `DTEND:${date}T${compactTime(slot.end)}`,
          `RRULE:FREQ=WEEKLY;BYDAY=${RRULE_DAY[day]};UNTIL=${until}`,
          `SUMMARY:${escapeText(subject)}`,
          "CATEGORIES:Clases",
          "END:VEVENT",
        );
      }
    }
  }

  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

/** Descarga el .ics en el navegador. */
export function downloadCalendar(ics: string, filename = "student-life-os.ics"): void {
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Enlace que abre Google Calendar con el evento (de día completo) prellenado. */
export function googleCalendarUrl(title: string, date: string, details?: string): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${compactDate(date)}/${compactDate(nextDay(date))}`,
  });
  if (details) params.set("details", details);
  return `https://calendar.google.com/calendar/render?${params}`;
}
