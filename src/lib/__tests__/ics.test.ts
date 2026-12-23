import { describe, expect, it } from "vitest";
import { buildCalendar, escapeText, foldLine, googleCalendarUrl } from "../ics";
import type { TimetableSlot } from "../../types";

// Miércoles 25-nov-2026
const now = new Date(2026, 10, 25, 9, 0);

const unfold = (ics: string) => ics.replace(/\r\n /g, "");

describe("ics", () => {
  it("escapa caracteres especiales", () => {
    expect(escapeText("Sala 3, piso 2; traer\\calc\nok")).toBe("Sala 3\\, piso 2\\; traer\\\\calc\\nok");
  });

  it("corta líneas a 75 octetos sin romper caracteres multibyte", () => {
    const long = "SUMMARY:" + "ñ".repeat(60);
    const folded = foldLine(long);
    for (const part of folded.split("\r\n")) {
      expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    }
    expect(folded.replace(/\r\n /g, "")).toBe(long);
  });

  it("exporta tareas pendientes y eventos como días completos, con CRLF", () => {
    const ics = buildCalendar({
      now,
      tasks: [
        { id: "t1", name: "Informe BD", subject: "Base de Datos", due: "2026-11-30", status: "pending", priority: "high" },
        { id: "t2", name: "Hecha", subject: "", due: "2026-11-30", status: "done", priority: "low" },
      ],
      events: [{ id: "e1", title: "Examen", date: "2026-12-31", color: "red", description: "Sala B" }],
    });
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    const flat = unfold(ics);
    expect(flat).toContain("UID:task-t1@student-life-os");
    expect(flat).toContain("DTSTART;VALUE=DATE:20261130\r\nDTEND;VALUE=DATE:20261201");
    expect(flat).not.toContain("Hecha");
    // Fin de año: DTEND pasa al 1 de enero
    expect(flat).toContain("DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101");
    expect(flat).toContain("DESCRIPTION:Sala B");
  });

  it("exporta el horario como clases semanales hasta fin de semestre", () => {
    const slot: TimetableSlot = { id: "s1", start: "08:00", end: "09:30", Mon: "Algoritmos", Tue: "", Wed: "", Thu: "", Fri: "Redes", Sat: "" };
    const flat = unfold(buildCalendar({ now, timetable: [slot], semesterEnd: "2027-03-31" }));
    // Próximo lunes desde el miércoles 25 → 30-nov; próximo viernes → 27-nov
    expect(flat).toContain("DTSTART:20261130T080000\r\nDTEND:20261130T093000\r\nRRULE:FREQ=WEEKLY;BYDAY=MO;UNTIL=20270331T235959\r\nSUMMARY:Algoritmos");
    expect(flat).toContain("DTSTART:20261127T080000");
    expect(flat.match(/BEGIN:VEVENT/g)).toHaveLength(2);
  });

  it("sin fin de semestre no exporta el horario", () => {
    const slot: TimetableSlot = { id: "s1", start: "08:00", end: "09:30", Mon: "X", Tue: "", Wed: "", Thu: "", Fri: "", Sat: "" };
    expect(buildCalendar({ now, timetable: [slot] })).not.toContain("BEGIN:VEVENT");
  });

  it("arma el enlace de Google Calendar", () => {
    const url = new URL(googleCalendarUrl("Lab Redes", "2026-11-26", "Sala 3"));
    expect(url.hostname).toBe("calendar.google.com");
    expect(url.searchParams.get("action")).toBe("TEMPLATE");
    expect(url.searchParams.get("text")).toBe("Lab Redes");
    expect(url.searchParams.get("dates")).toBe("20261126/20261127");
    expect(url.searchParams.get("details")).toBe("Sala 3");
  });
});

describe("buildCalendar · recordatorios", () => {
  it("exporta solo los que tienen hora, con alarma 10 min antes", () => {
    const ics = buildCalendar({
      reminders: [
        { id: "r1", title: "Llamar al profe", date: "", urgency: "soon", dueAt: "2026-04-15T23:50" },
        { id: "r2", title: "Texto libre", date: "Vie · 9:00", urgency: "normal" },
      ],
      now: new Date(Date.UTC(2026, 3, 1)),
    });
    expect(ics).toContain("UID:reminder-r1@student-life-os");
    expect(ics).toContain("DTSTART:20260415T235000");
    expect(ics).toContain("DTEND:20260416T000500"); // cruza la medianoche
    expect(ics).toContain("TRIGGER:-PT10M");
    expect(ics).not.toContain("reminder-r2");
  });
});
