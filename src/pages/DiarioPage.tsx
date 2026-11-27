import { useState } from "react";
import { Plus, Trash2, BookOpen } from "lucide-react";
import Modal from "../components/ui/Modal";
import { Input, Button } from "../components/ui/FormField";
import { useAppStore } from "../store/useAppStore";
import type { Mood, DiaryEntry } from "../types";
import { toLocalISODate } from "../lib/dates";

const MOODS: { key: Mood; emoji: string; label: string; color: string }[] = [
  { key: "amazing",  emoji: "🤩", label: "Increíble", color: "#84cc16" },
  { key: "bien",     emoji: "😊", label: "Bien",      color: "#34d399" },
  { key: "ok",       emoji: "😐", label: "Regular",   color: "#fbbf24" },
  { key: "mal",      emoji: "😔", label: "Mal",       color: "#fb923c" },
  { key: "terrible", emoji: "😰", label: "Terrible",  color: "#f87171" },
];

function EntryModal({ entry, onClose }: { entry: DiaryEntry; onClose: () => void }) {
  const mood = MOODS.find((m) => m.key === entry.mood)!;
  return (
    <Modal title={entry.title || "Sin título"} onClose={onClose} width={540}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 24 }}>{mood.emoji}</span>
          <span style={{ fontSize: 12, color: mood.color, fontWeight: 600 }}>{mood.label}</span>
          <span style={{ fontSize: 11, color: "var(--text-faint)", marginLeft: "auto" }}>{entry.date}</span>
        </div>
        {entry.tags.length > 0 && (
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
            {entry.tags.map((tag) => (
              <span key={tag} style={{ fontSize: 10, padding: "2px 8px", borderRadius: 9999,
                background: "var(--surface-3)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
                #{tag}
              </span>
            ))}
          </div>
        )}
        <div style={{ fontSize: 13, color: "var(--text)", lineHeight: 1.7, whiteSpace: "pre-wrap",
          background: "var(--surface-3)", padding: "12px 14px", borderRadius: "var(--radius-md)",
          border: "1px solid var(--border)" }}>
          {entry.content}
        </div>
      </div>
    </Modal>
  );
}

function NewEntryModal({ onClose }: { onClose: () => void }) {
  const addDiaryEntry = useAppStore((s) => s.addDiaryEntry);
  const today = toLocalISODate(new Date());
  const [date, setDate] = useState(today);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<Mood>("bien");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  function addTag(e: React.KeyboardEvent) {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      setTags((t) => [...t, tagInput.trim().toLowerCase()]);
      setTagInput("");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    addDiaryEntry({ date, title: title.trim(), content: content.trim(), mood, tags });
    onClose();
  }

  return (
    <Modal title="Nueva entrada" onClose={onClose} width={540}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Input label="Fecha" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          <Input label="Título (opcional)" placeholder="Ej: Un buen día" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 6, fontWeight: 600 }}>¿Cómo te sientes?</div>
          <div style={{ display: "flex", gap: 6 }}>
            {MOODS.map((m) => (
              <button key={m.key} type="button" onClick={() => setMood(m.key)}
                style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                  padding: "8px 4px", fontSize: 10, borderRadius: "var(--radius-md)", fontFamily: "inherit",
                  cursor: "pointer", transition: "all 120ms",
                  border: mood === m.key ? `1px solid ${m.color}` : "1px solid var(--border-2)",
                  background: mood === m.key ? `${m.color}20` : "var(--surface-3)",
                  color: mood === m.key ? m.color : "var(--text-faint)" }}>
                <span style={{ fontSize: 20 }}>{m.emoji}</span>{m.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 4, fontWeight: 600 }}>¿Qué pasó hoy? *</div>
          <textarea required value={content} onChange={(e) => setContent(e.target.value)} rows={6}
            placeholder="Escribe libremente sobre tu día..."
            style={{ width: "100%", padding: "10px 12px", fontSize: 13, background: "var(--surface-3)",
              color: "var(--text)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)",
              resize: "vertical", outline: "none", fontFamily: "inherit", lineHeight: 1.7 }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-dim)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")} />
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 4, fontWeight: 600 }}>
            Tags <span style={{ fontWeight: 400 }}>(Enter para agregar)</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: tags.length > 0 ? 6 : 0 }}>
            {tags.map((tag) => (
              <span key={tag} onClick={() => setTags((t) => t.filter((x) => x !== tag))}
                style={{ fontSize: 10, padding: "2px 8px", borderRadius: 9999, cursor: "pointer",
                  background: "var(--surface-3)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
                #{tag} ×
              </span>
            ))}
          </div>
          <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={addTag}
            placeholder="universidad, familia, logro…"
            style={{ width: "100%", padding: "6px 10px", fontSize: 11, background: "var(--surface-3)",
              color: "var(--text)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
              outline: "none", fontFamily: "inherit" }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-dim)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")} />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Guardar entrada</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function DiarioPage() {
  const diaryEntries = useAppStore((s) => s.diaryEntries);
  const deleteDiaryEntry = useAppStore((s) => s.deleteDiaryEntry);
  const [showNew, setShowNew] = useState(false);
  const [viewing, setViewing] = useState<DiaryEntry | null>(null);

  const sorted = [...diaryEntries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", marginBottom: 4 }}>Diario</h1>
          <p style={{ fontSize: 13, color: "var(--text-faint)" }}>
            {diaryEntries.length} entrada{diaryEntries.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={() => setShowNew(true)}
          style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700,
            padding: "8px 16px", borderRadius: "var(--radius-md)", fontFamily: "inherit",
            background: "var(--accent-glow)", color: "var(--accent)", border: "1px solid var(--accent-dim)", cursor: "pointer" }}>
          <Plus size={13} /> Nueva entrada
        </button>
      </div>

      {sorted.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-faint)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <BookOpen size={32} style={{ opacity: 0.3 }} />
          <span style={{ fontSize: 14 }}>Tu diario está vacío · escribe tu primera entrada</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {sorted.map((entry) => {
            const mood = MOODS.find((m) => m.key === entry.mood)!;
            return (
              <div key={entry.id} onClick={() => setViewing(entry)}
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)",
                  borderRadius: "var(--radius-md)", padding: "14px 16px", cursor: "pointer",
                  transition: "all 150ms" }}
                onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "var(--shadow-md)")}
                onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "none")}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <span style={{ fontSize: 22, marginTop: 1 }}>{mood.emoji}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>
                        {entry.title || "Sin título"}
                      </span>
                      <span style={{ fontSize: 10, color: "var(--text-faint)", marginLeft: "auto" }}>{entry.date}</span>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", overflow: "hidden",
                      display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {entry.content}
                    </div>
                    {entry.tags.length > 0 && (
                      <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
                        {entry.tags.map((tag) => (
                          <span key={tag} style={{ fontSize: 9, padding: "1px 6px", borderRadius: 9999,
                            background: "var(--surface-3)", color: "var(--text-faint)", border: "1px solid var(--border)" }}>
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); deleteDiaryEntry(entry.id); }}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)",
                      display: "flex", padding: 4, transition: "color 120ms", flexShrink: 0 }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "var(--red)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-faint)")}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showNew && <NewEntryModal onClose={() => setShowNew(false)} />}
      {viewing && <EntryModal entry={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
