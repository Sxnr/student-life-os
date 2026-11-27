import { describe, expect, it } from "vitest";
import { localISODate, toLocalISODate } from "../dates";

describe("fechas locales", () => {
  it("usa la fecha local, no la UTC", () => {
    // 22:30 del 27-nov en hora local
    const late = new Date(2026, 10, 27, 22, 30);
    expect(toLocalISODate(late)).toBe("2026-11-27");
  });

  it("suma días cruzando de mes", () => {
    expect(localISODate(5, new Date(2026, 10, 28))).toBe("2026-12-03");
  });
});
