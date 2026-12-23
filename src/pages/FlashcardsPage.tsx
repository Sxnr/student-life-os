import { useState } from "react";
import {
  Plus,
  Trash2,
  RotateCcw,
  ChevronLeft,
  BookOpen,
  Pencil,
} from "lucide-react";
import Modal from "../components/ui/Modal";
import { Input, Button } from "../components/ui/FormField";
import { useAppStore } from "../store/useAppStore";
import type { FlashDeck, FlashCard } from "../types";

// pdfjs pesa ~400 KB: se carga solo al importar un PDF.
async function loadPdfjs() {
  const [pdfjsLib, worker] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjsLib;
}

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

// ── Modal editar carta ────────────────────────────────────────────
function EditCardModal({
  card,
  deckId,
  onClose,
}: {
  card: FlashCard;
  deckId: string;
  onClose: () => void;
}) {
  const editFlashCard = useAppStore((s) => s.editFlashCard);
  const [front, setFront] = useState(card.front);
  const [back, setBack] = useState(card.back);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    editFlashCard(deckId, card.id, { front: front.trim(), back: back.trim() });
    onClose();
  }

  return (
    <Modal title="Editar carta" onClose={onClose} width={440}>
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 14 }}
      >
        <Input
          label="Frente (pregunta)"
          required
          value={front}
          onChange={(e) => setFront(e.target.value)}
        />
        <Input
          label="Reverso (respuesta)"
          required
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
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            Guardar cambios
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

          {/* Botones */}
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
                    (e.currentTarget.style.background = "rgba(248,113,113,0.22)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "rgba(248,113,113,0.12)")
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
  const [inputType, setInputType] = useState<"text" | "file" | "url">("text");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<{ front: string; back: string }[]>([]);
  const [error, setError] = useState("");

  // ── Leer archivo ─────────────────────────────────────────────────
  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      setLoading(true);
      try {
        const buffer = await file.arrayBuffer();
        const pdfjsLib = await loadPdfjs();
        const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
        let text = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const pageContent = await page.getTextContent();
          text += pageContent.items.map((item) => ("str" in item ? item.str : "")).join(" ") + "\n";
        }
        setContent(text.trim());
      } catch {
        setError("No se pudo leer el PDF. Intenta con TXT o MD.");
      } finally {
        setLoading(false);
      }
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => setContent((ev.target?.result as string) ?? "");
      reader.readAsText(file);
    }
  }

  // ── Scrape URL con Jina AI ────────────────────────────────────────
  async function handleScrapeUrl() {
    if (!url.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`https://r.jina.ai/${encodeURIComponent(url)}`);
      const text = await res.text();
      setContent(text.slice(0, 8000));
      setInputType("text");
    } catch {
      setError("No se pudo extraer el contenido de la URL.");
    } finally {
      setLoading(false);
    }
  }

  // ── Smart Parse ───────────────────────────────────────────────────
  function smartParse(text: string): { front: string; back: string }[] {
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const cards: { front: string; back: string }[] = [];
    for (let i = 0; i < lines.length; i++) {
      const qMatch = lines[i].match(/^[Qq][:-]\s*(.+)/);
      const aMatch = lines[i + 1]?.match(/^[Aa][:-]\s*(.+)/);
      if (qMatch && aMatch) {
        cards.push({ front: qMatch[1].trim(), back: aMatch[1].trim() });
        i++;
        continue;
      }
      const defMatch = lines[i].match(/^(.{3,40}?)\s*[:=\-–→]\s+(.{5,})$/);
      if (defMatch) {
        cards.push({
          front: `¿Qué es ${defMatch[1].trim()}?`,
          back: defMatch[2].trim(),
        });
        continue;
      }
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

  // ── Generar con IA (con retry automático) ─────────────────────────
  async function generateWithAI(attempt = 0) {
    if (!content.trim()) return;
    const key = import.meta.env.VITE_GROQ_API_KEY;
    if (!key) {
      setError("⚠️ Falta VITE_GROQ_API_KEY en el .env — reinicia el servidor");
      return;
    }
    setLoading(true);
    setError(attempt > 0 ? `Reintentando… (intento ${attempt + 1}/3)` : "");

    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: `Genera flashcards educativas. Responde SOLO con JSON sin markdown.
IMPORTANTE: No uses comillas dentro del texto, usa solo caracteres simples.
Formato exacto: [{"front":"pregunta","back":"respuesta"}]
Entre 5 y 10 flashcards. Sin saltos de línea dentro de los valores.`,
            },
            {
              role: "user",
              content: `Genera flashcards:\n\n${content.slice(0, 2000)}`,
            },
          ],
          temperature: 0.7,
          max_tokens: 1200,
        }),
      });

      // ── Rate limit → espera y reintenta ──────────────────────────
      if (res.status === 429) {
        const err = await res.json();
        const msg: string = err.error?.message ?? "";
        const waitMatch = msg.match(/try again in ([\d.]+)s/i);
        const waitSecs = waitMatch ? Math.ceil(parseFloat(waitMatch[1])) + 1 : 15;

        if (attempt < 2) {
          setError(`Rate limit — reintentando en ${waitSecs}s… (${attempt + 1}/3)`);
          await new Promise((r) => setTimeout(r, waitSecs * 1000));
          setLoading(false);
          return generateWithAI(attempt + 1);
        } else {
          throw new Error(
            "Rate limit alcanzado después de 3 intentos. Espera un momento e intenta de nuevo."
          );
        }
      }

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message ?? "Error en Groq");
      }

      const data = await res.json();
      const raw = data.choices[0].message.content.trim();

      const jsonMatch = raw.match(/\[[\s\S]*\]/);
      if (!jsonMatch) throw new Error("No se encontró JSON en la respuesta");

      const clean = jsonMatch[0]
        // eslint-disable-next-line no-control-regex -- limpia caracteres de control del JSON de la IA
        .replace(/[\u0000-\u001F\u007F]/g, (c: string) =>
          c === "\n" || c === "\r" || c === "\t" ? c : ""
        )
        .replace(/\\'/g, "'")
        .replace(/\n/g, " ")
        .replace(/\r/g, "");

      let cards: { front: string; back: string }[];
      try {
        cards = JSON.parse(clean);
      } catch {
        const pairs = [
          ...raw.matchAll(/"front"\s*:\s*"([^"]+)"\s*,\s*"back"\s*:\s*"([^"]+)"/g),
        ];
        if (pairs.length === 0)
          throw new Error("No se pudo parsear la respuesta de la IA");
        cards = pairs.map((m) => ({ front: m[1], back: m[2] }));
      }

      if (!Array.isArray(cards) || cards.length === 0)
        throw new Error("Respuesta inválida");
      setPreview(cards);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  function handleParse() {
    const cards = smartParse(content);
    if (cards.length === 0)
      setError('No se detectaron pares. Usa "Término: definición" o "Q: / A:"');
    else {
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
      width={620}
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
          {(["parse", "ai"] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setMode(t);
                setPreview([]);
                setError("");
                setContent("");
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
                background: mode === t ? "var(--surface-2)" : "transparent",
                color: mode === t ? "var(--text)" : "var(--text-faint)",
                boxShadow: mode === t ? "var(--shadow-sm)" : "none",
              }}
            >
              {t === "parse" ? "✦ Smart Parse (sin API)" : "✦ Generar con IA"}
            </button>
          ))}
        </div>

        {/* Selector tipo de input */}
        <div style={{ display: "flex", gap: 6 }}>
          {(["text", "file", "url"] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setInputType(t);
                setContent("");
                setUrl("");
                setError("");
              }}
              style={{
                fontSize: 11,
                padding: "4px 12px",
                borderRadius: "var(--radius-sm)",
                fontFamily: "inherit",
                border:
                  inputType === t
                    ? "1px solid var(--accent-dim)"
                    : "1px solid var(--border-2)",
                background:
                  inputType === t ? "var(--accent-glow)" : "var(--surface-3)",
                color: inputType === t ? "var(--accent)" : "var(--text-muted)",
                cursor: "pointer",
                transition: "all 120ms",
              }}
            >
              {t === "text"
                ? "📝 Texto"
                : t === "file"
                  ? "📄 Archivo (PDF/TXT)"
                  : "🔗 URL"}
            </button>
          ))}
        </div>

        {/* Input según tipo */}
        {inputType === "text" && (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              mode === "parse"
                ? "Término: definición\nQ: pregunta\nA: respuesta"
                : "Pega tus apuntes o describe el tema..."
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
        )}

        {inputType === "file" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "24px",
                border: "2px dashed var(--border-2)",
                borderRadius: "var(--radius-lg)",
                cursor: "pointer",
                background: "var(--surface-3)",
                transition: "all 150ms",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor = "var(--accent-dim)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = "var(--border-2)")
              }
            >
              <span style={{ fontSize: 28 }}>📄</span>
              <span
                style={{
                  fontSize: 12,
                  color: "var(--text-muted)",
                  fontWeight: 600,
                }}
              >
                {loading
                  ? "Leyendo archivo…"
                  : "Haz clic para subir PDF, TXT o MD"}
              </span>
              <span style={{ fontSize: 10, color: "var(--text-faint)" }}>
                Soporta: .pdf, .txt, .md, .csv
              </span>
              <input
                type="file"
                accept=".pdf,.txt,.md,.csv"
                onChange={handleFile}
                style={{ display: "none" }}
              />
            </label>
            {content && (
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-faint)",
                  background: "var(--surface-3)",
                  padding: "8px 12px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border)",
                }}
              >
                ✓ {content.length.toLocaleString()} caracteres extraídos
              </div>
            )}
          </div>
        )}

        {inputType === "url" && (
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://es.wikipedia.org/wiki/..."
              style={{
                flex: 1,
                padding: "8px 12px",
                fontSize: 12,
                background: "var(--surface-3)",
                color: "var(--text)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                outline: "none",
                fontFamily: "inherit",
              }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = "var(--accent-dim)")
              }
              onBlur={(e) =>
                (e.currentTarget.style.borderColor = "var(--border)")
              }
              onKeyDown={(e) => e.key === "Enter" && handleScrapeUrl()}
            />
            <Button
              variant="primary"
              onClick={handleScrapeUrl}
              disabled={!url.trim() || loading}
            >
              {loading ? "Extrayendo…" : "Extraer"}
            </Button>
          </div>
        )}

        {/* Aviso contenido largo */}
        {content.length > 2000 && mode === "ai" && (
          <div
            style={{
              fontSize: 11,
              color: "var(--text-faint)",
              padding: "6px 10px",
              background: "var(--surface-3)",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)",
            }}
          >
            ⚠️ Solo se enviarán los primeros 2,000 caracteres al modelo (
            {content.length.toLocaleString()} total)
          </div>
        )}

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
              onClick={mode === "parse" ? handleParse : () => generateWithAI()}
              disabled={!content.trim() || loading}
            >
              {loading
                ? "Procesando…"
                : mode === "parse"
                  ? "Parsear contenido"
                  : "Generar con IA"}
            </Button>
          </div>
        )}

        {/* Preview */}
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
  const [editingCard, setEditingCard] = useState<FlashCard | null>(null);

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
            onClick={() => resetDeck(deck.id)}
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
          {deck.cards.map((card) => (
            <div
              key={card.id}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr auto auto auto",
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
              {/* Botón editar */}
              <button
                onClick={() => setEditingCard(card)}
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
                  (e.currentTarget.style.color = "var(--accent)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "var(--text-faint)")
                }
                title="Editar carta"
              >
                <Pencil size={12} />
              </button>
              {/* Botón borrar */}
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
                title="Eliminar carta"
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
      {showGenerate && (
        <GenerateModal deck={deck} onClose={() => setShowGenerate(false)} />
      )}
      {editingCard && (
        <EditCardModal
          card={editingCard}
          deckId={deck.id}
          onClose={() => setEditingCard(null)}
        />
      )}
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────────
export default function FlashcardsPage() {
  const flashDecks = useAppStore((s) => s.flashDecks);
  const deleteFlashDeck = useAppStore((s) => s.deleteFlashDeck);

  const [showNew, setShowNew] = useState(false);
  const [activeDeck, setActiveDeck] = useState<FlashDeck | null>(null);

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
                onMouseLeave={(e) =>
                  (e.currentTarget.style.boxShadow = "none")
                }
              >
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