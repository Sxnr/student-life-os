import { useState } from "react";
import { Trash2, Heart } from "lucide-react";
import Modal from "../components/ui/Modal";
import { Button } from "../components/ui/FormField";
import { useAppStore } from "../store/useAppStore";
import { toLocalISODate } from "../lib/dates";

function NewGratitudeModal({ onClose }: { onClose: () => void }) {
  const addGratitudeEntry = useAppStore((s) => s.addGratitudeEntry);
  const today = toLocalISODate(new Date());
  const [items, setItems] = useState(["", "", ""]);
  const [reflection, setReflection] = useState("");

  function updateItem(i: number, val: string) {
    setItems((arr) => arr.map((v, idx) => (idx === i ? val : v)));
  }
  function addItem() {
    if (items.length < 6) setItems((arr) => [...arr, ""]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validItems = items.filter((item) => item.trim());
    if (validItems.length === 0) return;
    addGratitudeEntry({ date: today, items: validItems, reflection: reflection.trim() });
    onClose();
  }

  const prompts = [
    "¿Qué te alegró hoy?",
    "¿A quién agradeces y por qué?",
    "¿Qué pequeña cosa estuvo bien?",
    "¿Qué aprendiste hoy?",
    "¿Qué tienes que otros no tienen?",
    "¿Qué momento quieres recordar?",
  ];

  return (
    <Modal title="Gratitud de hoy" onClose={onClose} width={480}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: 11, color: "var(--text-faint)", textAlign: "center", fontStyle: "italic" }}>
          Escribe {items.length} cosas por las que estás agradecido hoy
        </div>
        {items.map((item, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--accent-glow)",
              border: "1px solid var(--accent-dim)", display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--accent)", fontSize: 10, fontWeight: 800, flexShrink: 0 }}>
              {i + 1}
            </div>
            <input value={item} onChange={(e) => updateItem(i, e.target.value)}
              placeholder={prompts[i]}
              style={{ flex: 1, padding: "8px 12px", fontSize: 12, background: "var(--surface-3)",
                color: "var(--text)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)",
                outline: "none", fontFamily: "inherit" }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-dim)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")} />
          </div>
        ))}
        {items.length < 6 && (
          <button type="button" onClick={addItem}
            style={{ fontSize: 11, color: "var(--accent)", background: "none", border: "none",
              cursor: "pointer", fontFamily: "inherit", textAlign: "left", padding: "0 34px" }}>
            + Agregar otra
          </button>
        )}
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 4, fontWeight: 600 }}>
            Reflexión del día <span style={{ fontWeight: 400 }}>(opcional)</span>
          </div>
          <textarea value={reflection} onChange={(e) => setReflection(e.target.value)} rows={3}
            placeholder="¿Cómo me sentí hoy? ¿Qué intención tengo para mañana?"
            style={{ width: "100%", padding: "8px 12px", fontSize: 12, background: "var(--surface-3)",
              color: "var(--text)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)",
              resize: "none", outline: "none", fontFamily: "inherit", lineHeight: 1.6 }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-dim)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")} />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Guardar gratitud</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function GratitudPage() {
  const gratitudeEntries = useAppStore((s) => s.gratitudeEntries);
  const deleteGratitudeEntry = useAppStore((s) => s.deleteGratitudeEntry);
  const [showNew, setShowNew] = useState(false);

  const today = toLocalISODate(new Date());
  const todayEntry = gratitudeEntries.find((e) => e.date === today);
  const sorted = [...gratitudeEntries].sort((a, b) => b.date.localeCompare(a.date));
  const streak = (() => {
    let count = 0;
    const d = new Date();
    while (true) {
      const s = toLocalISODate(d);
      if (gratitudeEntries.some((e) => e.date === s)) { count++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return count;
  })();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", marginBottom: 4 }}>Gratitud</h1>
          <p style={{ fontSize: 13, color: "var(--text-faint)" }}>Empieza el día con intención</p>
        </div>
        {!todayEntry && (
          <button onClick={() => setShowNew(true)}
            style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700,
              padding: "8px 16px", borderRadius: "var(--radius-md)", fontFamily: "inherit",
              background: "var(--accent-glow)", color: "var(--accent)", border: "1px solid var(--accent-dim)", cursor: "pointer" }}>
            <Heart size={13} /> Gratitud de hoy
          </button>
        )}
      </div>

      {streak > 0 && (
        <div style={{ background: "var(--accent-glow)", border: "1px solid var(--accent-dim)",
          borderRadius: "var(--radius-lg)", padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 28 }}>🔥</span>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--accent)" }}>{streak} días seguidos</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>¡Sigue así! La gratitud es un hábito.</div>
          </div>
        </div>
      )}

      {todayEntry && (
        <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)", padding: "16px 18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text)" }}>✨ Gratitud de hoy</span>
            <span style={{ fontSize: 10, color: "var(--text-faint)" }}>{todayEntry.date}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {todayEntry.items.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: "var(--accent-glow)",
                  border: "1px solid var(--accent-dim)", display: "flex", alignItems: "center", justifyContent: "center",
                  color: "var(--accent)", fontSize: 9, fontWeight: 800, flexShrink: 0, marginTop: 1 }}>
                  {i + 1}
                </div>
                <span style={{ fontSize: 13, color: "var(--text)", lineHeight: 1.5 }}>{item}</span>
              </div>
            ))}
            {todayEntry.reflection && (
              <div style={{ marginTop: 4, fontSize: 12, color: "var(--text-muted)", fontStyle: "italic",
                borderTop: "1px solid var(--border)", paddingTop: 10, lineHeight: 1.6 }}>
                {todayEntry.reflection}
              </div>
            )}
          </div>
        </div>
      )}

      {sorted.filter((e) => e.date !== today).length > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-faint)", marginBottom: 8, textTransform: "uppercase" }}>
            Entradas anteriores
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {sorted.filter((e) => e.date !== today).map((entry) => (
              <div key={entry.id} style={{ background: "var(--surface-2)", border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)", padding: "12px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 10, color: "var(--text-faint)", marginBottom: 6 }}>{entry.date}</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                      {entry.items.map((item, i) => (
                        <div key={i} style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", gap: 6 }}>
                          <span style={{ color: "var(--accent)", fontWeight: 700 }}>·</span>{item}
                        </div>
                      ))}
                    </div>
                  </div>
                  <button onClick={() => deleteGratitudeEntry(entry.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)",
                      display: "flex", padding: 4, transition: "color 120ms", flexShrink: 0 }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "var(--red)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-faint)")}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {gratitudeEntries.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-faint)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Heart size={32} style={{ opacity: 0.3 }} />
          <span style={{ fontSize: 14 }}>Empieza tu práctica de gratitud · 5 minutos al día</span>
        </div>
      )}

      {showNew && <NewGratitudeModal onClose={() => setShowNew(false)} />}
    </div>
  );
}
