import { describe, expect, it } from "vitest";
import type { Reminder } from "../../types";
import { buildDueAt, formatReminderDate, isOverdue, parseDueAt, sortReminders } from "../reminders";

const now = new Date(2026, 3, 15, 10, 0); // mié 15 abr 2026, 10:00
const r = (over: Partial<Reminder>): Reminder => ({ id: "x", title: "t", date: "", urgency: "normal", ...over });

describe("parseDueAt", () => {
  it("interpreta la hora como local", () => {
    const d = parseDueAt("2026-04-15T14:30")!;
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 3, 15, 14, 30]);
  });
  it("rechaza formatos inválidos", () => {
    expect(parseDueAt("Vie 17 Abr · 09:00")).toBeNull();
    expect(parseDueAt(undefined)).toBeNull();
  });
});

describe("formatReminderDate", () => {
  it("usa Hoy / Mañana / Ayer", () => {
    expect(formatReminderDate(r({ dueAt: "2026-04-15T14:00" }), now)).toBe("Hoy · 14:00");
    expect(formatReminderDate(r({ dueAt: "2026-04-16T09:00" }), now)).toBe("Mañana · 09:00");
    expect(formatReminderDate(r({ dueAt: "2026-04-14T18:30" }), now)).toBe("Ayer · 18:30");
  });
  it("muestra el día para fechas lejanas", () => {
    expect(formatReminderDate(r({ dueAt: "2026-04-24T09:00" }), now)).toMatch(/24.*abr.* · 09:00/i);
  });
  it("cae al texto libre de recordatorios antiguos", () => {
    expect(formatReminderDate(r({ date: "Vie 17 Abr · 09:00" }), now)).toBe("Vie 17 Abr · 09:00");
  });
});

it("isOverdue", () => {
  expect(isOverdue(r({ dueAt: "2026-04-15T09:59" }), now)).toBe(true);
  expect(isOverdue(r({ dueAt: "2026-04-15T10:01" }), now)).toBe(false);
  expect(isOverdue(r({ date: "texto" }), now)).toBe(false);
});

it("sortReminders: con fecha primero y en orden, luego por urgencia", () => {
  const list = [
    r({ id: "free-normal", urgency: "normal" }),
    r({ id: "late", dueAt: "2026-04-20T09:00" }),
    r({ id: "free-urgent", urgency: "urgent" }),
    r({ id: "soon", dueAt: "2026-04-16T09:00" }),
  ];
  expect(sortReminders(list).map((x) => x.id)).toEqual(["soon", "late", "free-urgent", "free-normal"]);
});

it("buildDueAt", () => {
  expect(buildDueAt("2026-04-15", "14:30")).toBe("2026-04-15T14:30");
  expect(buildDueAt("2026-04-15", "")).toBe("2026-04-15T09:00");
  expect(buildDueAt("", "14:30")).toBeUndefined();
});
