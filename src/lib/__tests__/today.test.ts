import { describe, expect, it } from "vitest";
import { classesToday, dueTasks, greeting, habitsForToday, upcomingEvents } from "../today";
import type { Habit, Task, TimetableSlot } from "../../types";

// Miércoles 25-nov-2026, 10:00 hora local
const now = new Date(2026, 10, 25, 10, 0);

const slot = (id: string, start: string, end: string, wed: string): TimetableSlot => ({
  id, start, end, Mon: "", Tue: "", Wed: wed, Thu: "", Fri: "", Sat: "",
});

describe("classesToday", () => {
  const timetable = [
    slot("c", "11:30", "13:00", "Redes"),
    slot("a", "08:00", "09:30", "Algoritmos"),
    slot("b", "09:45", "11:15", "BD"),
    slot("x", "14:00", "15:30", ""),
  ];

  it("ordena por hora, omite bloques vacíos y marca la clase en curso", () => {
    expect(classesToday(timetable, now).map((c) => [c.subject, c.state])).toEqual([
      ["Algoritmos", "past"],
      ["BD", "now"],
      ["Redes", "later"],
    ]);
  });

  it("si no hay clase en curso, marca la siguiente", () => {
    const at1120 = new Date(2026, 10, 25, 11, 20);
    expect(classesToday(timetable, at1120).find((c) => c.state === "next")?.subject).toBe("Redes");
  });

  it("domingo no hay clases", () => {
    expect(classesToday(timetable, new Date(2026, 10, 29, 10))).toEqual([]);
  });
});

describe("dueTasks", () => {
  const t = (id: string, due: string, status: Task["status"] = "pending"): Task => ({
    id, name: id, subject: "", due, status, priority: "medium",
  });

  it("clasifica vencidas, hoy, mañana y próximas; excluye terminadas y lejanas", () => {
    const tasks = [
      t("lejos", "2026-12-20"),
      t("mañana", "2026-11-26"),
      t("vencida", "2026-11-20"),
      t("hecha", "2026-11-25", "done"),
      t("hoy", "2026-11-25"),
      t("sin-fecha", ""),
      t("pronto", "2026-11-28"),
    ];
    expect(dueTasks(tasks, now).map((d) => [d.task.id, d.when])).toEqual([
      ["vencida", "overdue"],
      ["hoy", "today"],
      ["mañana", "tomorrow"],
      ["pronto", "soon"],
    ]);
  });
});

describe("upcomingEvents", () => {
  it("incluye hoy y los próximos 2 días", () => {
    const ev = (id: string, date: string) => ({ id, title: id, date, color: "green" });
    const res = upcomingEvents([ev("ayer", "2026-11-24"), ev("hoy", "2026-11-25"), ev("pasado", "2026-11-27"), ev("lejos", "2026-11-30")], now);
    expect(res.map((e) => e.id)).toEqual(["hoy", "pasado"]);
  });
});

describe("habitsForToday", () => {
  const h = (id: string, frequency: Habit["frequency"], completedDates: string[]): Habit => ({
    id, name: id, icon: "", color: "green", frequency, completedDates,
  });

  it("muestra diarios y semanales pendientes esta semana", () => {
    const res = habitsForToday(
      [
        h("diario", "daily", ["2026-11-25"]),
        h("semanal-hecho-lunes", "weekly", ["2026-11-23"]),
        h("semanal-pendiente", "weekly", ["2026-11-16"]),
      ],
      now,
    );
    expect(res.map((r) => [r.habit.id, r.done])).toEqual([
      ["diario", true],
      ["semanal-pendiente", false],
    ]);
  });
});

describe("greeting", () => {
  it("según la hora", () => {
    expect(greeting(new Date(2026, 0, 1, 9))).toBe("Buenos días");
    expect(greeting(new Date(2026, 0, 1, 15))).toBe("Buenas tardes");
    expect(greeting(new Date(2026, 0, 1, 22))).toBe("Buenas noches");
  });
});
