import { useState } from "react";
import {
  Plus,
  Trash2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Check,
  X,
} from "lucide-react";
import Modal from "../components/ui/Modal";
import { Input, Button } from "../components/ui/FormField";
import { useAppStore } from "../store/useAppStore";
import type { FlashDeck, FlashCard } from "../types";

const DECK_COLORS = [
  "#84cc16",
  "#60a5fa",
  "#a78bfa",
  "#fbbf24",
  "#f87171",
  "#34d399",
  "#fb923c",
  "#22d3ee",
];

// ── Modal nuevo deck ──────────────────────────────────────────────
function NewDeckModal({ onClose }: { onClose: () => void }) {
  const addFlashDeck = useAppStore((s) => s.addFlashDeck);
  const courses = useAppStore((s) => s.courses);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState(courses[0]?.name ?? "");
  const [color, setColor] = useState(DECK_COLORS[0]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    addFlashDeck({ name: name.trim(), subject, color });
    onClose();
  }

  return (
    <Modal title="Nuevo deck" onClose={onClose} width={400}>
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 14 }}
      >
        <Input
          label="Nombre del deck"
          required
          placeholder="Ej: Árboles B+"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {courses.length > 0 && (
          <div>
            <div
              style={{
                fontSize: 11,
                color: "var(--text-faint)",
                marginBottom: 6,
                fontWeight: 600,
              }}
            >
              Ramo
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {courses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSubject(c.name)}
                  style={{
                    fontSize: 11,
                    padding: "3px 10px",
                    borderRadius: "var(--radius-sm)",
                    fontFamily: "inherit",
                    cursor: "pointer",
                    transition: "all 120ms",
                    border:
                      subject === c.name
                        ? "1px solid var(--accent-dim)"
                        : "1px solid var(--border-2)",
                    background:
                      subject === c.name
                        ? "var(--accent-glow)"
                        : "var(--surface-3)",
                    color:
                      subject === c.name
                        ? "var(--accent)"
                        : "var(--text-muted)",
                  }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}
        <div>
          <div
            style={{
              fontSize: 11,
              color: "var(--text-faint)",
              marginBottom: 6,
              fontWeight: 600,
            }}
          >
            Color
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {DECK_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: c,
                  border:
                    color === c
                      ? "2px solid var(--text)"
                      : "2px solid transparent",
                  cursor: "pointer",
                  transition: "border 120ms",
                }}
              />
            ))}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            paddingTop: 4,
          }}
        >
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            Crear deck
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// ── Modal agregar carta ───────────────────────────────────────────
function NewCardModal({
  deck,
  onClose,
}: {
  deck: FlashDeck;
  onClose: () => void;
}) {
  const addFlashCard = useAppStore((s) => s.addFlashCard);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    addFlashCard(deck.id, { front: front.trim(), back: back.trim() });
    setFront("");
    setBack("");
  }

  return (
    <Modal title={`Agregar carta — ${deck.name}`} onClose={onClose} width={440}>
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 14 }}
      >
        <Input
          label="Frente (pregunta)"
          required
          placeholder="Ej: ¿Qué es un árbol AVL?"
          value={front}
          onChange={(e) => setFront(e.target.value)}
        />
        <Input
          label="Reverso (respuesta)"
          required
          placeholder="Ej: Árbol BST balanceado por altura…"
          value={back}
          onChange={(e) => setBack(e.target.value)}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            paddingTop: 4,
          }}
        >
          <Button variant="ghost" type="button" onClick={onClose}>
            Cerrar
          </Button>
          <Button variant="primary" type="submit">
            Agregar carta
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// ── Modo estudio ──────────────────────────────────────────────────
function StudyMode({
  deck,
  onClose,
}: {
  deck: FlashDeck;
  onClose: () => void;
}) {
  const setCardKnown = useAppStore((s) => s.setCardKnown);
  const resetDeck = useAppStore((s) => s.resetDeck);

  // Usamos solo las cartas que NO están marcadas como sabidas
  // para poder re-estudiar solo las pendientes
  const allCards = deck.cards;
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [finished, setFinished] = useState(false);
  const [results, setResults] = useState<{ known: number; unknown: number }>({
    known: 0,
    unknown: 0,
  });

  const card = allCards[index];

  function handleAnswer(known: boolean) {
    // Setea el valor EXACTO — no invierte
    setCardKnown(deck.id, card.id, known);

    const newResults = {
      known: results.known + (known ? 1 : 0),
      unknown: results.unknown + (known ? 0 : 1),
    };
    setResults(newResults);

    if (index + 1 >= allCards.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setFlipped(false);
    }
  }

  function handleRestart() {
    resetDeck(deck.id);
    setIndex(0);
    setFlipped(false);
    setFinished(false);
    setResults({ known: 0, unknown: 0 });
  }

  if (allCards.length === 0)
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.7)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 50,
        }}
      >
        <div
          style={{
            background: "var(--surface-2)",
            borderRadius: "var(--radius-lg)",
            padding: "32px 40px",
            textAlign: "center",
            border: "1px solid var(--border)",
          }}
        >
          <p style={{ color: "var(--text-muted)", marginBottom: 16 }}>
            Este deck no tiene cartas.
          </p>
          <Button variant="ghost" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    );

  return (
    <div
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
            padding: "40px 48px",
            textAlign: "center",
            border: "1px solid var(--border)",
            maxWidth: 400,
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 12 }}>
            {results.known === allCards.length
              ? "🎉"
              : results.known > results.unknown
                ? "👍"
                : "📖"}
          </div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: "var(--text)",
              marginBottom: 6,
            }}
          >
            ¡Deck completado!
          </div>
          <div
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              marginBottom: 20,
            }}
          >
            <span style={{ color: "#84cc16", fontWeight: 700 }}>
              {results.known} sabidas
            </span>
            {" · "}
            <span style={{ color: "var(--red)", fontWeight: 700 }}>
              {results.unknown} a repasar
            </span>
          </div>
          {/* Barra de resultado */}
          <div
            style={{
              height: 8,
              background: "var(--surface-4)",
              borderRadius: 9999,
              marginBottom: 20,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                borderRadius: 9999,
                width: `${(results.known / allCards.length) * 100}%`,
                background: "#84cc16",
                transition: "width 0.6s ease",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <Button variant="ghost" onClick={handleRestart}>
              Reintentar
            </Button>
            <Button variant="primary" onClick={onClose}>
              Terminar
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Progreso */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 12, color: "var(--text-faint)" }}>
              {index + 1} / {allCards.length}
            </span>
            <div
              style={{
                width: 200,
                height: 4,
                background: "var(--surface-4)",
                borderRadius: 9999,
              }}
            >
              <div
                style={{
                  height: "100%",
                  borderRadius: 9999,
                  width: `${(index / allCards.length) * 100}%`,
                  background: deck.color,
                  transition: "width 300ms",
                }}
              />
            </div>
            <div style={{ display: "flex", gap: 8, fontSize: 11 }}>
              <span style={{ color: "#84cc16", fontWeight: 700 }}>
                ✓ {results.known}
              </span>
              <span style={{ color: "var(--red)", fontWeight: 700 }}>
                ✗ {results.unknown}
              </span>
            </div>
          </div>

          {/* Carta */}
          <div
            onClick={() => setFlipped((f) => !f)}
            style={{
              width: "100%",
              maxWidth: 540,
              minHeight: 280,
              background: flipped ? "var(--surface-3)" : "var(--surface-2)",
              border: `2px solid ${flipped ? deck.color : "var(--border)"}`,
              borderRadius: "var(--radius-xl)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "32px 40px",
              textAlign: "center",
              cursor: "pointer",
              transition: "all 200ms",
              userSelect: "none",
            }}
          >
            <div
              style={{
                fontSize: 9,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: flipped ? deck.color : "var(--text-faint)",
                marginBottom: 16,
              }}
            >
              {flipped ? "Respuesta" : "Pregunta · haz clic para revelar"}
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 600,
                color: "var(--text)",
                lineHeight: 1.5,
              }}
            >
              {flipped ? card.back : card.front}
            </div>
            {!flipped && (
              <div
                style={{
                  marginTop: 24,
                  fontSize: 10,
                  color: "var(--text-faint)",
                  padding: "4px 12px",
                  background: "var(--surface-3)",
                  borderRadius: 9999,
                  border: "1px solid var(--border)",
                }}
              >
                clic para revelar
              </div>
            )}
          </div>

          {/* Botones — solo aparecen después de revelar */}
          <div style={{ height: 52, display: "flex", alignItems: "center" }}>
            {flipped ? (
              <div style={{ display: "flex", gap: 16 }}>
                <button
                  onClick={() => handleAnswer(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 28px",
                    fontSize: 13,
                    fontWeight: 700,
                    borderRadius: "var(--radius-md)",
                    fontFamily: "inherit",
                    background: "rgba(248,113,113,0.12)",
                    color: "var(--red)",
                    border: "1px solid rgba(248,113,113,0.3)",
                    cursor: "pointer",
                    transition: "all 140ms",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background =
                      "rgba(248,113,113,0.22)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background =
                      "rgba(248,113,113,0.12)")
                  }
                >
                  ✗ No la sé
                </button>
                <button
                  onClick={() => handleAnswer(true)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 28px",
                    fontSize: 13,
                    fontWeight: 700,
                    borderRadius: "var(--radius-md)",
                    fontFamily: "inherit",
                    background: "rgba(132,204,22,0.12)",
                    color: "#84cc16",
                    border: "1px solid rgba(132,204,22,0.3)",
                    cursor: "pointer",
                    transition: "all 140ms",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "rgba(132,204,22,0.22)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "rgba(132,204,22,0.12)")
                  }
                >
                  ✓ La sé
                </button>
              </div>
            ) : (
              <p style={{ fontSize: 12, color: "var(--text-faint)" }}>
                Revela la respuesta antes de responder
              </p>
            )}
          </div>

          <button
            onClick={onClose}
            style={{
              fontSize: 11,
              color: "var(--text-faint)",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Salir del modo estudio
          </button>
        </>
      )}
    </div>
  );
}

// ── Modal Generador IA ────────────────────────────────────────────
function GenerateModal({
  deck,
  onClose,
}: {
  deck: FlashDeck;
  onClose: () => void;
}) {
  const addFlashCard = useAppStore((s) => s.addFlashCard);

  const [mode, setMode] = useState<"parse" | "ai">("parse");
  const [content, setContent] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<{ front: string; back: string }[]>([]);
  const [error, setError] = useState("");

  // ── Parser inteligente (sin API) ──────────────────────────────────
  function smartParse(text: string): { front: string; back: string }[] {
    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const cards: { front: string; back: string }[] = [];

    // Modo Q/A explícito:  Q: ... A: ...
    for (let i = 0; i < lines.length; i++) {
      const qMatch = lines[i].match(/^[Qq][:\-]\s*(.+)/);
      const aMatch = lines[i + 1]?.match(/^[Aa][:\-]\s*(.+)/);
      if (qMatch && aMatch) {
        cards.push({ front: qMatch[1].trim(), back: aMatch[1].trim() });
        i++; // saltar línea A
        continue;
      }

      // Modo definición:  Término: definición  o  Término - definición  o  Término = definición
      const defMatch = lines[i].match(/^(.{3,40}?)\s*[:=\-–→]\s+(.{5,})$/);
      if (defMatch) {
        cards.push({
          front: `¿Qué es ${defMatch[1].trim()}?`,
          back: defMatch[2].trim(),
        });
        continue;
      }

      // Modo bullet con negrita:  **Término** descripción
      const boldMatch = lines[i].match(/^\*{1,2}(.+?)\*{1,2}\s+(.+)$/);
      if (boldMatch) {
        cards.push({
          front: `¿Qué es ${boldMatch[1].trim()}?`,
          back: boldMatch[2].trim(),
        });
        continue;
      }
    }

    return cards;
  }

  // ── Generador con OpenAI ──────────────────────────────────────────
  async function generateWithAI() {
    if (!content.trim() || !apiKey.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `Eres un generador de flashcards educativas. 
Dado un texto o tema, genera entre 5 y 15 flashcards de estudio.
Responde SOLO con JSON válido, sin markdown, en este formato exacto:
[{"front":"pregunta clara","back":"respuesta concisa"}]
Las preguntas deben ser directas y educativas. Las respuestas, cortas y precisas.`,
            },
            {
              role: "user",
              content: `Genera flashcards de estudio para este contenido:\n\n${content}`,
            },
          ],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message ?? "Error en la API");
      }

      const data = await res.json();
      const text = data.choices[0].message.content.trim();
      const cards = JSON.parse(text);

      if (!Array.isArray(cards))
        throw new Error("Respuesta inválida de la API");
      setPreview(cards);
    } catch (e: any) {
      setError(e.message ?? "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  function handleParse() {
    const cards = smartParse(content);
    if (cards.length === 0) {
      setError(
        'No se detectaron pares pregunta/respuesta. Usa el formato "Término: definición" o "Q: pregunta / A: respuesta"',
      );
    } else {
      setError("");
      setPreview(cards);
    }
  }

  function handleAddAll() {
    preview.forEach((c) => addFlashCard(deck.id, c));
    onClose();
  }

  function removePreviewCard(i: number) {
    setPreview((p) => p.filter((_, idx) => idx !== i));
  }

  return (
    <Modal
      title={`Generar flashcards — ${deck.name}`}
      onClose={onClose}
      width={600}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Tabs modo */}
        <div
          style={{
            display: "flex",
            background: "var(--surface-3)",
            borderRadius: "var(--radius-sm)",
            padding: 3,
            width: "fit-content",
            gap: 2,
          }}
        >
          {(
            [
              { key: "parse", label: "✦ Smart Parse (sin API)" },
              { key: "ai", label: "✦ Generar con IA" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setMode(t.key);
                setPreview([]);
                setError("");
              }}
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: "5px 14px",
                borderRadius: "var(--radius-sm)",
                fontFamily: "inherit",
                border: "none",
                cursor: "pointer",
                transition: "all 140ms",
                background: mode === t.key ? "var(--surface-2)" : "transparent",
                color: mode === t.key ? "var(--text)" : "var(--text-faint)",
                boxShadow: mode === t.key ? "var(--shadow-sm)" : "none",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Instrucciones */}
        {mode === "parse" ? (
          <div
            style={{
              background: "var(--surface-3)",
              borderRadius: "var(--radius-md)",
              padding: "10px 12px",
              fontSize: 11,
              color: "var(--text-muted)",
              border: "1px solid var(--border)",
            }}
          >
            <strong style={{ color: "var(--text)" }}>
              Formatos soportados:
            </strong>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "4px 16px",
                marginTop: 6,
              }}
            >
              {[
                ["Término: definición", 'Crea pregunta "¿Qué es…?"'],
                ["Término - definición", 'Crea pregunta "¿Qué es…?"'],
                ["Término = definición", 'Crea pregunta "¿Qué es…?"'],
                [
                  "Q: pregunta\\nA: respuesta",
                  "Par pregunta/respuesta directo",
                ],
                ["**Término** descripción", "Texto con negrita (Markdown)"],
              ].map(([fmt, desc]) => (
                <div key={fmt}>
                  <code style={{ fontSize: 10, color: "var(--accent)" }}>
                    {fmt}
                  </code>
                  <span
                    style={{
                      fontSize: 10,
                      color: "var(--text-faint)",
                      marginLeft: 5,
                    }}
                  >
                    → {desc}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Input
              label="OpenAI API Key"
              type="password"
              placeholder="sk-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              hint="Tu key no se guarda. Solo se usa para esta petición."
            />
          </div>
        )}

        {/* Área de texto */}
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--text-faint)",
              marginBottom: 6,
            }}
          >
            {mode === "parse"
              ? "Contenido a parsear"
              : "Tema o contenido para generar flashcards"}
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              mode === "parse"
                ? "Pega tu contenido aquí.\nEj:\nÁrbol AVL: Árbol BST balanceado por altura\nComplejidad: O(log n) para búsqueda, inserción y eliminación\nQ: ¿Qué es un árbol B+?\nA: Árbol de búsqueda con nodos de múltiples llaves"
                : 'Describe el tema o pega el texto del que quieres generar flashcards.\nEj: "Complejidad algorítmica y notación Big-O" o pega directamente apuntes de clase.'
            }
            rows={8}
            style={{
              width: "100%",
              padding: "10px 12px",
              fontSize: 12,
              fontFamily: "var(--font-mono)",
              background: "var(--surface-3)",
              color: "var(--text)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              resize: "vertical",
              outline: "none",
              lineHeight: 1.6,
            }}
            onFocus={(e) =>
              (e.currentTarget.style.borderColor = "var(--accent-dim)")
            }
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = "var(--border)")
            }
          />
        </div>

        {/* Error */}
        {error && (
          <div
            style={{
              padding: "8px 12px",
              background: "rgba(248,113,113,0.1)",
              border: "1px solid rgba(248,113,113,0.3)",
              borderRadius: "var(--radius-sm)",
              fontSize: 11,
              color: "var(--red)",
            }}
          >
            {error}
          </div>
        )}

        {/* Botón generar */}
        {preview.length === 0 && (
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              onClick={mode === "parse" ? handleParse : generateWithAI}
              disabled={
                !content.trim() || loading || (mode === "ai" && !apiKey.trim())
              }
            >
              {loading
                ? "Generando…"
                : mode === "parse"
                  ? "Parsear contenido"
                  : "Generar con IA"}
            </Button>
          </div>
        )}

        {/* Preview de cartas generadas */}
        {preview.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{ fontSize: 12, fontWeight: 700, color: "var(--text)" }}
              >
                {preview.length} flashcards generadas — revisa antes de agregar:
              </div>
              <button
                onClick={() => {
                  setPreview([]);
                  setError("");
                }}
                style={{
                  fontSize: 10,
                  color: "var(--text-faint)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                ← Volver a editar
              </button>
            </div>

            <div
              style={{
                maxHeight: 300,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              {preview.map((card, i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr auto",
                    gap: 10,
                    alignItems: "start",
                    background: "var(--surface-3)",
                    borderRadius: "var(--radius-md)",
                    padding: "8px 12px",
                    border: "1px solid var(--border)",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 9,
                        color: "var(--text-faint)",
                        fontWeight: 700,
                        marginBottom: 3,
                        textTransform: "uppercase",
                      }}
                    >
                      Frente
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text)" }}>
                      {card.front}
                    </div>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 9,
                        color: "var(--text-faint)",
                        fontWeight: 700,
                        marginBottom: 3,
                        textTransform: "uppercase",
                      }}
                    >
                      Reverso
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      {card.back}
                    </div>
                  </div>
                  <button
                    onClick={() => removePreviewCard(i)}
                    style={{
                      padding: 4,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--text-faint)",
                      transition: "color 120ms",
                      display: "flex",
                      marginTop: 2,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "var(--red)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--text-faint)")
                    }
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>

            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}
            >
              <Button variant="ghost" onClick={onClose}>
                Cancelar
              </Button>
              <Button variant="primary" onClick={handleAddAll}>
                Agregar {preview.length} flashcards al deck
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

// ── Vista de un deck ──────────────────────────────────────────────
function DeckView({ deck, onBack }: { deck: FlashDeck; onBack: () => void }) {
  const deleteFlashCard = useAppStore((s) => s.deleteFlashCard);
  const resetDeck = useAppStore((s) => s.resetDeck);
  const [showAdd, setShowAdd] = useState(false);
  const [studying, setStudying] = useState(false);
  const [showGenerate, setShowGenerate] = useState(false);

  const known = deck.cards.filter((c) => c.known).length;
  const unknown = deck.cards.length - known;
  const pct = deck.cards.length > 0 ? (known / deck.cards.length) * 100 : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          onClick={onBack}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontSize: 12,
            color: "var(--text-faint)",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "4px 0",
            fontFamily: "inherit",
          }}
        >
          <ChevronLeft size={14} /> Volver
        </button>
        <div
          style={{ flex: 1, display: "flex", alignItems: "center", gap: 10 }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: deck.color,
            }}
          />
          <span style={{ fontSize: 18, fontWeight: 800, color: "var(--text)" }}>
            {deck.name}
          </span>
          <span style={{ fontSize: 12, color: "var(--text-faint)" }}>
            {deck.subject}
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => {
              resetDeck(deck.id);
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              padding: "5px 10px",
              borderRadius: "var(--radius-sm)",
              fontFamily: "inherit",
              border: "1px solid var(--border)",
              background: "none",
              color: "var(--text-faint)",
              cursor: "pointer",
            }}
          >
            <RotateCcw size={11} /> Reset
          </button>
          <button
            onClick={() => setShowAdd(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              padding: "5px 10px",
              borderRadius: "var(--radius-sm)",
              fontFamily: "inherit",
              border: "1px solid var(--border-2)",
              background: "var(--surface-3)",
              color: "var(--text-muted)",
              cursor: "pointer",
            }}
          >
            <Plus size={11} /> Carta
          </button>
          <button
            onClick={() => setStudying(true)}
            disabled={deck.cards.length === 0}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              fontWeight: 700,
              padding: "5px 14px",
              borderRadius: "var(--radius-sm)",
              fontFamily: "inherit",
              border: "1px solid var(--accent-dim)",
              background:
                deck.cards.length > 0
                  ? "var(--accent-glow)"
                  : "var(--surface-3)",
              color:
                deck.cards.length > 0 ? "var(--accent)" : "var(--text-faint)",
              cursor: deck.cards.length > 0 ? "pointer" : "default",
            }}
          >
            <BookOpen size={11} /> Estudiar
          </button>

          <button
            onClick={() => setShowGenerate(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              fontWeight: 600,
              padding: "5px 10px",
              borderRadius: "var(--radius-sm)",
              fontFamily: "inherit",
              border: "1px solid var(--border-2)",
              background: "var(--surface-3)",
              color: "var(--text-muted)",
              cursor: "pointer",
            }}
          >
            ✦ Generar
          </button>
        </div>
      </div>

      {/* Stats */}
      <div
        style={{
          background: "var(--surface-2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: "14px 16px",
          display: "flex",
          alignItems: "center",
          gap: 20,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ textAlign: "center" }}>
            <div
              style={{ fontSize: 20, fontWeight: 800, color: "var(--text)" }}
            >
              {deck.cards.length}
            </div>
            <div style={{ fontSize: 10, color: "var(--text-faint)" }}>
              Total
            </div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#84cc16" }}>
              {known}
            </div>
            <div style={{ fontSize: 10, color: "var(--text-faint)" }}>
              Sabidas
            </div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "var(--red)" }}>
              {unknown}
            </div>
            <div style={{ fontSize: 10, color: "var(--text-faint)" }}>
              A repasar
            </div>
          </div>
        </div>
        {deck.cards.length > 0 && (
          <div style={{ flex: 1, minWidth: 120 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 4,
                fontSize: 10,
                color: "var(--text-faint)",
              }}
            >
              <span>Progreso</span>
              <span style={{ color: deck.color, fontWeight: 700 }}>
                {Math.round(pct)}%
              </span>
            </div>
            <div
              style={{
                height: 6,
                background: "var(--surface-4)",
                borderRadius: 9999,
              }}
            >
              <div
                style={{
                  height: "100%",
                  borderRadius: 9999,
                  width: `${pct}%`,
                  background: deck.color,
                  transition: "width 0.5s ease",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Lista de cartas */}
      {deck.cards.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "48px 0",
            color: "var(--text-faint)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <BookOpen size={28} style={{ opacity: 0.3 }} />
          <span style={{ fontSize: 13 }}>
            Sin cartas · haz clic en "+ Carta" para agregar.
          </span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {deck.cards.map((card, i) => (
            <div
              key={card.id}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr auto auto",
                alignItems: "center",
                gap: 12,
                background: "var(--surface-2)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                padding: "10px 14px",
                borderLeft: `3px solid ${card.known ? "#84cc16" : "var(--border)"}`,
              }}
            >
              <div
                style={{ fontSize: 12, color: "var(--text)", fontWeight: 500 }}
              >
                {card.front}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                {card.back}
              </div>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  padding: "2px 7px",
                  borderRadius: 9999,
                  whiteSpace: "nowrap",
                  background: card.known
                    ? "rgba(132,204,22,0.1)"
                    : "var(--surface-4)",
                  color: card.known ? "#84cc16" : "var(--text-faint)",
                }}
              >
                {card.known ? "✓ Sabida" : "? Pendiente"}
              </span>
              <button
                onClick={() => deleteFlashCard(deck.id, card.id)}
                style={{
                  color: "var(--text-faint)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 4,
                  display: "flex",
                  transition: "color 120ms",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "var(--red)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "var(--text-faint)")
                }
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <NewCardModal deck={deck} onClose={() => setShowAdd(false)} />
      )}
      {studying && <StudyMode deck={deck} onClose={() => setStudying(false)} />}
        {showGenerate && <GenerateModal deck={deck} onClose={() => setShowGenerate(false)} />}
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────────
export default function FlashcardsPage() {
  const flashDecks = useAppStore((s) => s.flashDecks);
  const deleteFlashDeck = useAppStore((s) => s.deleteFlashDeck);

  const [showNew, setShowNew] = useState(false);
  const [activeDeck, setActiveDeck] = useState<FlashDeck | null>(null);

  // Sincronizar deck activo con store actualizado
  const currentDeck = activeDeck
    ? (flashDecks.find((d) => d.id === activeDeck.id) ?? null)
    : null;

  if (currentDeck)
    return <DeckView deck={currentDeck} onBack={() => setActiveDeck(null)} />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: "var(--text)",
              marginBottom: 4,
            }}
          >
            Flashcards
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-faint)" }}>
            Decks de estudio con modo repaso activo.
          </p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12,
            fontWeight: 700,
            padding: "8px 16px",
            borderRadius: "var(--radius-md)",
            fontFamily: "inherit",
            background: "var(--accent-glow)",
            color: "var(--accent)",
            border: "1px solid var(--accent-dim)",
            cursor: "pointer",
          }}
        >
          <Plus size={13} /> Nuevo deck
        </button>
      </div>

      {/* Grid de decks */}
      {flashDecks.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "60px 0",
            color: "var(--text-faint)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <BookOpen size={32} style={{ opacity: 0.3 }} />
          <span style={{ fontSize: 14 }}>
            Sin decks · crea el primero para empezar.
          </span>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: 12,
          }}
        >
          {flashDecks.map((deck) => {
            const known = deck.cards.filter((c) => c.known).length;
            const pct =
              deck.cards.length > 0 ? (known / deck.cards.length) * 100 : 0;
            return (
              <div
                key={deck.id}
                onClick={() => setActiveDeck(deck)}
                style={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  borderTop: `3px solid ${deck.color}`,
                  borderRadius: "var(--radius-lg)",
                  padding: "16px 16px 14px",
                  cursor: "pointer",
                  transition: "all 150ms",
                  position: "relative",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.boxShadow = "var(--shadow-md)")
                }
                onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "none")}
              >
                {/* Botón eliminar */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteFlashDeck(deck.id);
                  }}
                  style={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    color: "var(--text-faint)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 4,
                    display: "flex",
                    transition: "color 120ms",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "var(--red)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "var(--text-faint)")
                  }
                >
                  <Trash2 size={12} />
                </button>

                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "var(--text)",
                    marginBottom: 4,
                  }}
                >
                  {deck.name}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--text-faint)",
                    marginBottom: 14,
                  }}
                >
                  {deck.subject} · {deck.cards.length} cartas
                </div>

                <div
                  style={{
                    height: 4,
                    background: "var(--surface-4)",
                    borderRadius: 9999,
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      borderRadius: 9999,
                      width: `${pct}%`,
                      background: deck.color,
                      transition: "width 0.5s",
                    }}
                  />
                </div>
                <div style={{ fontSize: 10, color: "var(--text-faint)" }}>
                  <span style={{ color: "#84cc16", fontWeight: 700 }}>
                    {known}
                  </span>
                  {" / "}
                  {deck.cards.length} sabidas
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showNew && <NewDeckModal onClose={() => setShowNew(false)} />}
    </div>
  );
}
