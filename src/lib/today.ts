// Lógica de la vista "Hoy": funciones puras para poder testearlas.
import type { CalendarEvent, Habit, Task, TimetableSlot } from "../types";
import { localISODate } from "./dates";

const DAY_KEYS = [null, "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
type DayKey = Exclude<(typeof DAY_KEYS)[number], null>;

export interface ClassToday {
  id: string;
  subject: string;
  start: string;
  end: string;
  state: "past" | "now" | "next" | "later";
}

/** "HH:MM" de una fecha, para comparar con los bloques del horario. */
function hhmm(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Clases del día según el horario semanal (domingo no hay columna). */
export function classesToday(timetable: TimetableSlot[], now: Date): ClassToday[] {
  const key: DayKey | null = DAY_KEYS[now.getDay()];
  if (!key) return [];
  const time = hhmm(now);
  const classes: ClassToday[] = timetable
    .filter((slot) => slot[key]?.trim())
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((slot): ClassToday => ({
      id: slot.id,
      subject: slot[key],
      start: slot.start,
      end: slot.end,
      state:
        time >= slot.end ? "past" : time >= slot.start ? "now" : "later",
    }));
  const firstUpcoming = classes.find((c) => c.state === "later");
  if (firstUpcoming && !classes.some((c) => c.state === "now")) firstUpcoming.state = "next";
  return classes;
}

export interface DueTask {
  task: Task;
  when: "overdue" | "today" | "tomorrow" | "soon";
}

/** Tareas no terminadas que vencen en los próximos `days` días (o ya vencieron). */
export function dueTasks(tasks: Task[], now: Date, days = 3): DueTask[] {
  const today = localISODate(0, now);
  const tomorrow = localISODate(1, now);
  const limit = localISODate(days, now);
  return tasks
    .filter((t) => t.status !== "done" && t.due && t.due <= limit)
    .sort((a, b) => a.due.localeCompare(b.due))
    .map((task) => ({
      task,
      when:
        task.due < today
          ? "overdue"
          : task.due === today
            ? "today"
            : task.due === tomorrow
              ? "tomorrow"
              : "soon",
    }));
}

/** Eventos de hoy y los próximos `days` días. */
export function upcomingEvents(events: CalendarEvent[], now: Date, days = 2): CalendarEvent[] {
  const today = localISODate(0, now);
  const limit = localISODate(days, now);
  return events
    .filter((e) => e.date >= today && e.date <= limit)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Hábitos diarios, y semanales que aún no se cumplen esta semana (lun-dom). */
export function habitsForToday(habits: Habit[], now: Date): { habit: Habit; done: boolean }[] {
  const today = localISODate(0, now);
  const mondayOffset = (now.getDay() + 6) % 7;
  const weekStart = localISODate(-mondayOffset, now);
  return habits
    .filter(
      (h) =>
        h.frequency === "daily" ||
        h.completedDates.includes(today) ||
        !h.completedDates.some((d) => d >= weekStart && d <= today),
    )
    .map((habit) => ({ habit, done: habit.completedDates.includes(today) }));
}

export function greeting(now: Date): string {
  const h = now.getHours();
  if (h < 6) return "Buenas noches";
  if (h < 12) return "Buenos días";
  if (h < 20) return "Buenas tardes";
  return "Buenas noches";
}
