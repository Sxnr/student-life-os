import { useEffect, useState } from "react";
import { useAppStore } from "../../store/useAppStore";
import type { FlashCard, FlashDeck } from "../../types";
import { Button } from "../ui/FormField";
import { localISODate } from "../../lib/dates";
import { dueCards, GRADE_LABEL, previewInterval } from "../../lib/srs";
import type { ReviewGrade } from "../../lib/srs";

const GRADES: { grade: ReviewGrade; key: string; color: string }[] = [
  { grade: "again", key: "1", color: "var(--red)" },
  { grade: "hard", key: "2", color: "var(--amber)" },
  { grade: "good", key: "3", color: "var(--accent)" },
  { grade: "easy", key: "4", color: "var(--blue)" },
];

interface Props {
  deck: FlashDeck;
  /** "due": solo las pendientes de hoy (repetición espaciada). "all": todas. */
  mode: "due" | "all";
  onClose: () => void;
}

/**
 * Sesión de repaso. Las tarjetas marcadas "Otra vez" vuelven al final de la
 * cola hasta que se respondan bien.
 * Teclado: Espacio/Enter voltea · 1-4 responde · Esc sale.
 */
export default function StudyMode({ deck, mode, onClose }: Props) {
  const reviewCard = useAppStore((s) => s.reviewCard);
  const today = localISODate();

  // La cola se fija al abrir: así las respuestas no reordenan la sesión.
  const [queue, setQueue] = useState<FlashCard[]>(() =>
    mode === "due" ? dueCards(deck, today) : deck.cards,
  );
  const [initialCount] = useState(queue.length);
  const [flipped, setFlipped] = useState(false);
  const [stats, setStats] = useState<Record<ReviewGrade, number>>({ again: 0, hard: 0, good: 0, easy: 0 });

  // Versión actual de la tarjeta (el store tiene los campos SRS al día)
  const current = queue[0]
    ? (deck.cards.find((c) => c.id === queue[0].id) ?? queue[0])
    : undefined;
  const finished = !current;

  function answer(grade: ReviewGrade) {
    if (!current) return;
    reviewCard(deck.id, current.id, grade);
    setStats((s) => ({ ...s, [grade]: s[grade] + 1 }));
    setQueue(([first, ...rest]) => (grade === "again" ? [...rest, first] : rest));
    setFlipped(false);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") return onClose();
      if (finished) return;
      if (!flipped && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setFlipped(true);
        return;
      }
      const g = flipped && GRADES.find((x) => x.key === e.key);
      if (g) answer(g.grade);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const done = initialCount - queue.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Repasar ${deck.name}`}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
        flexDirection: "column",
        gap: 24,
        padding: 24,
      }}
    >
      {finished ? (
        <div
          style={{
            background: "var(--surface-2)",
            borderRadius: "var(--radius-lg)",
            padding: "36px 44px",
            textAlign: "center",
            border: "1px solid var(--border)",
            maxWidth: 420,
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 12 }}>{initialCount ? "🎉" : "☕"}</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: "var(--text)", marginBottom: 6 }}>
            {initialCount ? "¡Repaso terminado!" : "Nada pendiente por hoy"}
          </div>
          <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 20px", textWrap: "pretty" }}>
            {initialCount
              ? "Cada tarjeta volverá a aparecer justo antes de que la olvides."
              : "Ya repasaste todo lo de este mazo. Vuelve mañana o estudia todas las tarjetas."}
          </p>
          {initialCount > 0 && (
            <div style={{ display: "flex", justifyContent: "center", gap: 14, fontSize: 12, marginBottom: 22 }}>
              {GRADES.map(({ grade, color }) => (
                <span key={grade} style={{ color }}>
                  <strong style={{ fontVariantNumeric: "tabular-nums" }}>{stats[grade]}</strong> {GRADE_LABEL[grade]}
                </span>
              ))}
            </div>
          )}
          <Button variant="primary" onClick={onClose}>
            Terminar
          </Button>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 12, color: "var(--text-faint)", fontVariantNumeric: "tabular-nums" }}>
              {done} / {initialCount}
            </span>
            <div style={{ width: 220, height: 4, background: "var(--surface-4)", borderRadius: 9999 }}>
              <div
                style={{
                  height: "100%",
                  borderRadius: 9999,
                  width: `${initialCount ? (done / initialCount) * 100 : 0}%`,
                  background: "var(--accent)",
                  transition: "width 300ms",
                }}
              />
            </div>
            <span style={{ fontSize: 11, color: "var(--text-faint)" }}>
              {queue.length} {queue.length === 1 ? "restante" : "restantes"}
            </span>
          </div>

          <button
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? "Respuesta. Clic para ver la pregunta" : "Pregunta. Clic para ver la respuesta"}
            style={{
              width: "100%",
              maxWidth: 560,
              minHeight: 280,
              background: flipped ? "var(--surface-3)" : "var(--surface-2)",
              border: `2px solid ${flipped ? "var(--accent-dim)" : "var(--border)"}`,
              borderRadius: "var(--radius-xl)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "32px 40px",
              textAlign: "center",
              cursor: "pointer",
              transition: "background 200ms, border-color 200ms",
              fontFamily: "inherit",
            }}
          >
            <span
              style={{
                fontSize: 9,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: flipped ? "var(--accent)" : "var(--text-faint)",
                marginBottom: 16,
              }}
            >
              {flipped ? "Respuesta" : "Pregunta"}
            </span>
            <span style={{ fontSize: 18, fontWeight: 600, color: "var(--text)", lineHeight: 1.5, textWrap: "pretty" }}>
              {flipped ? current.back : current.front}
            </span>
            {!flipped && (
              <span style={{ marginTop: 22, fontSize: 11, color: "var(--text-faint)" }}>
                Clic o <kbd style={kbd}>Espacio</kbd> para revelar
              </span>
            )}
          </button>

          <div style={{ minHeight: 64, display: "flex", alignItems: "center" }}>
            {flipped ? (
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                {GRADES.map(({ grade, key, color }) => (
                  <button
                    key={grade}
                    onClick={() => answer(grade)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2,
                      minWidth: 104,
                      padding: "10px 16px",
                      borderRadius: "var(--radius-md)",
                      fontFamily: "inherit",
                      background: "var(--surface-2)",
                      color,
                      border: `1px solid ${color}`,
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{GRADE_LABEL[grade]}</span>
                    <span style={{ fontSize: 10, color: "var(--text-faint)" }}>
                      {previewInterval(current, grade, today)} · <kbd style={kbd}>{key}</kbd>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: 12, color: "var(--text-faint)", margin: 0 }}>
                Piensa la respuesta antes de revelarla
              </p>
            )}
          </div>

          <button
            onClick={onClose}
            style={{ fontSize: 11, color: "var(--text-faint)", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}
          >
            Salir (Esc)
          </button>
        </>
      )}
    </div>
  );
}

const kbd: React.CSSProperties = {
  fontFamily: "inherit",
  fontSize: 10,
  padding: "0 4px",
  borderRadius: 3,
  border: "1px solid var(--border-2)",
};
