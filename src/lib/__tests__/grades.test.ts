import { describe, expect, it } from "vitest";
import { currentAverage, projectedFinal, requiredGrade, semesterAverage } from "../grades";
import type { GradeItem, SubjectGrades } from "../../types";

const item = (score: number, weight: number): GradeItem => ({ id: `${score}-${weight}`, name: "x", score, maxScore: 7, weight });
const subject = (items: GradeItem[], extra: Partial<SubjectGrades> = {}): SubjectGrades => ({
  id: "s", subject: "Cálculo", items, passingGrade: 4, maxGrade: 7, ...extra,
});

describe("currentAverage", () => {
  it("pondera por el peso evaluado", () => {
    // (5*20 + 3*30) / 50 = 3.8
    expect(currentAverage([item(5, 20), item(3, 30)])).toBeCloseTo(3.8);
  });
  it("sin notas → null", () => {
    expect(currentAverage([])).toBeNull();
  });
});

describe("requiredGrade", () => {
  it("calcula la nota necesaria en lo que falta", () => {
    // Llevo 3.8 en 50%. Necesito x: (190 + 50x)/100 = 4 → x = 4.2
    expect(requiredGrade(subject([item(5, 20), item(3, 30)]))).toEqual({ kind: "needed", grade: 4.2, remaining: 50 });
  });

  it("redondea hacia arriba a un decimal", () => {
    // 3.5 en 40% → (140 + 60x)/100 = 4 → x = 4.333… → 4.4
    expect(requiredGrade(subject([item(3.5, 40)]))).toMatchObject({ kind: "needed", grade: 4.4 });
  });

  it("ya aprobado si con un 1.0 alcanza", () => {
    // 7.0 en 70% → 490 + 30*1 = 520 → 5.2 ≥ 4
    expect(requiredGrade(subject([item(7, 70)]))).toEqual({ kind: "passed" });
  });

  it("imposible si ni con un 7.0 alcanza, e informa la mejor nota posible", () => {
    // 1.5 en 80% → (120 + 20*7)/100 = 2.6
    const r = requiredGrade(subject([item(1.5, 80)]));
    expect(r.kind).toBe("impossible");
    if (r.kind === "impossible") expect(r.best).toBeCloseTo(2.6);
  });

  it("todo evaluado → nota final", () => {
    expect(requiredGrade(subject([item(4, 50), item(5, 50)]))).toEqual({ kind: "complete", final: 4.5, passed: true });
  });

  it("permite otra meta (p. ej. eximirse con 5.5)", () => {
    expect(requiredGrade(subject([item(5, 50)]), 5.5)).toEqual({ kind: "needed", grade: 6, remaining: 50 });
  });
});

describe("projectedFinal", () => {
  it("proyecta la nota final con una nota hipotética", () => {
    expect(projectedFinal([item(5, 20), item(3, 30)], 6)).toBeCloseTo(4.9);
  });
});

describe("semesterAverage", () => {
  it("promedia ramos con notas y cuenta aprobados y en riesgo", () => {
    const res = semesterAverage([
      subject([item(6, 100)]),
      subject([item(3, 50)]),
      subject([]),
    ]);
    expect(res.average).toBeCloseTo(4.5);
    expect(res.passing).toBe(1);
    expect(res.atRisk).toBe(1);
  });
});
