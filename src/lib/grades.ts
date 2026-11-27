// Cálculos de notas (escala chilena 1.0 – 7.0 por defecto).
import type { GradeItem, SubjectGrades } from "../types";

const EPS = 1e-9;

/** Peso total ya evaluado (0-100+). */
export function evaluatedWeight(items: GradeItem[]): number {
  return items.reduce((a, b) => a + b.weight, 0);
}

/** Promedio ponderado de lo evaluado hasta ahora. Sin pesos, promedio simple. */
export function currentAverage(items: GradeItem[]): number | null {
  if (items.length === 0) return null;
  const totalW = evaluatedWeight(items);
  if (totalW === 0) return items.reduce((a, b) => a + b.score, 0) / items.length;
  return items.reduce((a, b) => a + b.score * b.weight, 0) / totalW;
}

/** Nota final si en todo lo que falta se saca `rest`. */
export function projectedFinal(items: GradeItem[], rest: number): number {
  const totalW = Math.min(evaluatedWeight(items), 100);
  const done = items.reduce((a, b) => a + b.score * b.weight, 0);
  return (done + rest * (100 - totalW)) / 100;
}

export type Requirement =
  | { kind: "complete"; final: number; passed: boolean }   // ya está todo evaluado
  | { kind: "passed" }                                      // aprueba aunque saque la mínima
  | { kind: "impossible"; best: number }                    // ni con la máxima alcanza
  | { kind: "needed"; grade: number; remaining: number };   // nota necesaria en lo que falta

/** Redondea hacia arriba a 1 decimal (si necesitas 4.53, necesitas un 4.6). */
function ceil1(n: number): number {
  return Math.ceil(n * 10 - EPS) / 10;
}

/**
 * ¿Cuánto necesito en lo que queda para llegar a `target` (por defecto la nota
 * de aprobación)? Supone que lo que falta suma 100 - peso evaluado.
 */
export function requiredGrade(sg: SubjectGrades, target = sg.passingGrade, minGrade = 1): Requirement {
  const totalW = evaluatedWeight(sg.items);
  const remaining = 100 - totalW;
  if (remaining <= EPS) {
    const final = currentAverage(sg.items) ?? 0;
    return { kind: "complete", final, passed: final + EPS >= target };
  }
  const done = sg.items.reduce((a, b) => a + b.score * b.weight, 0);
  const needed = (target * 100 - done) / remaining;
  if (needed <= minGrade + EPS) return { kind: "passed" };
  if (needed > sg.maxGrade + EPS) return { kind: "impossible", best: projectedFinal(sg.items, sg.maxGrade) };
  return { kind: "needed", grade: ceil1(needed), remaining };
}

/** Promedio del semestre: media simple de los promedios de cada ramo con notas. */
export function semesterAverage(all: SubjectGrades[]): { average: number | null; passing: number; atRisk: number } {
  const avgs = all
    .map((sg) => ({ sg, avg: currentAverage(sg.items) }))
    .filter((x): x is { sg: SubjectGrades; avg: number } => x.avg !== null);
  if (!avgs.length) return { average: null, passing: 0, atRisk: 0 };
  return {
    average: avgs.reduce((a, b) => a + b.avg, 0) / avgs.length,
    passing: avgs.filter((x) => x.avg + EPS >= x.sg.passingGrade).length,
    atRisk: avgs.filter((x) => x.avg + EPS < x.sg.passingGrade).length,
  };
}
