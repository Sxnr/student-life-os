// Repetición espaciada (SM-2 simplificado, como Anki).
// Cada respuesta ajusta cuándo vuelve a aparecer la tarjeta: lo que cuesta
// se repasa pronto, lo que ya sabes se espacia cada vez más.
import type { FlashCard, FlashDeck } from "../types";
import { localISODate } from "./dates";

export type ReviewGrade = "again" | "hard" | "good" | "easy";

export const GRADE_LABEL: Record<ReviewGrade, string> = {
  again: "Otra vez",
  hard: "Difícil",
  good: "Bien",
  easy: "Fácil",
};

const MIN_EASE = 1.3;
const DEFAULT_EASE = 2.5;

export type SrsFields = Required<Pick<FlashCard, "dueDate" | "intervalDays" | "ease" | "reps" | "known">>;

/** Nuevo estado de la tarjeta tras responder con `grade` en la fecha `today`. */
export function review(card: FlashCard, grade: ReviewGrade, today: string): SrsFields {
  const ease = card.ease ?? DEFAULT_EASE;
  const interval = card.intervalDays ?? 0;
  const reps = card.reps ?? 0;
  const from = new Date(`${today}T12:00`);

  if (grade === "again") {
    return { reps: 0, intervalDays: 0, ease: Math.max(MIN_EASE, ease - 0.2), dueDate: today, known: false };
  }

  let next: number;
  if (grade === "hard") next = Math.max(1, Math.round(interval * 1.2));
  else if (reps === 0) next = grade === "easy" ? 3 : 1;
  else if (reps === 1) next = grade === "easy" ? 6 : 3;
  else next = Math.round(interval * ease * (grade === "easy" ? 1.3 : 1));

  const newEase =
    grade === "hard" ? Math.max(MIN_EASE, ease - 0.15) : grade === "easy" ? ease + 0.15 : ease;

  return {
    reps: reps + 1,
    intervalDays: Math.max(1, next),
    ease: Math.round(newEase * 100) / 100,
    dueDate: localISODate(Math.max(1, next), from),
    known: true,
  };
}

/** Pendiente hoy: nunca repasada o con fecha vencida. */
export function isDue(card: FlashCard, today: string): boolean {
  return !card.dueDate || card.dueDate <= today;
}

export function dueCards(deck: FlashDeck, today: string): FlashCard[] {
  return deck.cards.filter((c) => isDue(c, today));
}

export function cardsDueCount(decks: FlashDeck[], today: string): number {
  return decks.reduce((n, d) => n + dueCards(d, today).length, 0);
}

/** Texto corto del próximo intervalo, para mostrar en cada botón. */
export function previewInterval(card: FlashCard, grade: ReviewGrade, today: string): string {
  const { intervalDays } = review(card, grade, today);
  if (intervalDays === 0) return "hoy";
  if (intervalDays === 1) return "1 día";
  if (intervalDays < 30) return `${intervalDays} días`;
  const months = Math.round(intervalDays / 30);
  return months === 1 ? "1 mes" : `${months} meses`;
}
