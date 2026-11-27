import { describe, expect, it } from "vitest";
import { cardsDueCount, isDue, previewInterval, review } from "../srs";
import type { FlashCard } from "../../types";

const today = "2026-11-25";
const card = (extra: Partial<FlashCard> = {}): FlashCard => ({ id: "c", front: "f", back: "b", known: false, ...extra });

describe("review (SM-2)", () => {
  it("tarjeta nueva + Bien → mañana", () => {
    expect(review(card(), "good", today)).toMatchObject({ reps: 1, intervalDays: 1, dueDate: "2026-11-26", known: true });
  });

  it("segunda vez Bien → 3 días, luego se multiplica por ease", () => {
    const r2 = review(card({ reps: 1, intervalDays: 1 }), "good", today);
    expect(r2.intervalDays).toBe(3);
    const r3 = review(card({ reps: 2, intervalDays: 3, ease: 2.5 }), "good", today);
    expect(r3.intervalDays).toBe(8);
    expect(r3.dueDate).toBe("2026-12-03");
  });

  it("Otra vez reinicia, baja ease y queda para hoy", () => {
    const r = review(card({ reps: 4, intervalDays: 20, ease: 2.5 }), "again", today);
    expect(r).toMatchObject({ reps: 0, intervalDays: 0, ease: 2.3, dueDate: today, known: false });
  });

  it("ease nunca baja de 1.3", () => {
    expect(review(card({ ease: 1.35 }), "again", today).ease).toBe(1.3);
    expect(review(card({ ease: 1.35, reps: 3, intervalDays: 5 }), "hard", today).ease).toBe(1.3);
  });

  it("Fácil espacia más que Bien", () => {
    const base = card({ reps: 3, intervalDays: 10, ease: 2.5 });
    expect(review(base, "easy", today).intervalDays).toBeGreaterThan(review(base, "good", today).intervalDays);
  });
});

describe("pendientes", () => {
  it("nuevas y vencidas están pendientes; futuras no", () => {
    expect(isDue(card(), today)).toBe(true);
    expect(isDue(card({ dueDate: "2026-11-20" }), today)).toBe(true);
    expect(isDue(card({ dueDate: "2026-11-30" }), today)).toBe(false);
    const deck = { id: "d", name: "d", subject: "", color: "", cards: [card(), card({ id: "x", dueDate: "2027-01-01" })] };
    expect(cardsDueCount([deck], today)).toBe(1);
  });

  it("previewInterval en texto", () => {
    expect(previewInterval(card(), "again", today)).toBe("hoy");
    expect(previewInterval(card(), "good", today)).toBe("1 día");
    expect(previewInterval(card({ reps: 5, intervalDays: 40, ease: 2.5 }), "good", today)).toBe("3 meses");
  });
});
