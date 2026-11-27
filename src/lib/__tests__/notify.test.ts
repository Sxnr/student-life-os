import { describe, expect, it } from "vitest";
import { pendingAlerts } from "../notify";
import type { Task } from "../../types";

const now = new Date(2026, 10, 25, 9, 0);
const t = (id: string, due: string, status: Task["status"] = "pending"): Task => ({
  id, name: id, subject: "BD", due, status, priority: "high",
});

describe("pendingAlerts", () => {
  it("avisa entregas de hoy y mañana, no las terminadas ni las lejanas", () => {
    const res = pendingAlerts(
      [t("hoy", "2026-11-25"), t("mañana", "2026-11-26"), t("hecha", "2026-11-25", "done"), t("lejos", "2026-12-10")],
      [],
      now,
    );
    expect(res.map((a) => [a.title, a.body])).toEqual([
      ["Entrega hoy", "hoy · BD"],
      ["Entrega mañana", "mañana · BD"],
    ]);
  });

  it("la clave incluye la fecha: se vuelve a avisar al día siguiente", () => {
    const [a] = pendingAlerts([t("x", "2026-11-26")], [], now);
    const [b] = pendingAlerts([t("x", "2026-11-26")], [], new Date(2026, 10, 26, 9));
    expect(a.title).toBe("Entrega mañana");
    expect(b.title).toBe("Entrega hoy");
    expect(a.key).not.toBe(b.key);
  });

  it("eventos de hoy", () => {
    const res = pendingAlerts([], [{ id: "e", title: "Lab Redes", date: "2026-11-25", color: "blue" }], now);
    expect(res).toEqual([{ key: "event:e:2026-11-25", title: "Hoy en tu calendario", body: "Lab Redes" }]);
  });
});
