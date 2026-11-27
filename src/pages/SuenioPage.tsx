import { useState } from "react";
import { Plus, Trash2, Moon } from "lucide-react";
import Modal from "../components/ui/Modal";
import { Input, Button } from "../components/ui/FormField";
import { useAppStore } from "../store/useAppStore";
import type { SleepQuality } from "../types";
import { toLocalISODate } from "../lib/dates";

const QUALITY_LABELS: Record<SleepQuality, string> = {
  1: "Horrible", 2: "Mal", 3: "Regular", 4: "Bien", 5: "Excelente",
};
const QUALITY_COLORS: Record<SleepQuality, string> = {
  1: "#f87171", 2: "#fb923c", 3: "#fbbf24", 4: "#84cc16", 5: "#34d399",
};

function calcHours(bedtime: string, wakeTime: string): number {
  if (!bedtime || !wakeTime) return 0;
  const [bh, bm] = bedtime.split(":").map(Number);
  const [wh, wm] = wakeTime.split(":").map(Number);
  let mins = (wh * 60 + wm) - (bh * 60 + bm);
  if (mins < 0) mins += 24 * 60;
  return Math.round((mins / 60) * 10) / 10;
}

function NewSleepModal({ onClose }: { onClose: () => void }) {
  const addSleepEntry = useAppStore((s) => s.addSleepEntry);
  const today = toLocalISODate(new Date());
  const [date, setDate] = useState(today);
  const [bedtime, setBedtime] = useState("23:00");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [quality, setQuality] = useState<SleepQuality>(4);
  const [notes, setNotes] = useState("");
  const hours = calcHours(bedtime, wakeTime);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    addSleepEntry({ date, bedtime, wakeTime, quality, notes });
    onClose();
  }

  return (
    <Modal title="Registrar sueño" onClose={onClose} width={420}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Input label="Fecha" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Input label="Me dormí" type="time" required value={bedtime} onChange={(e) => setBedtime(e.target.value)} />
          <Input label="Me desperté" type="time" required value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} />
        </div>
        {hours > 0 && (
          <div style={{ textAlign: "center", fontSize: 24, fontWeight: 800,
            color: hours >= 7 ? "#84cc16" : hours >= 5 ? "#fbbf24" : "#f87171" }}>
            {hours}h dormidas
          </div>
        )}
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 6, fontWeight: 600 }}>Calidad del sueño</div>
          <div style={{ display: "flex", gap: 6 }}>
            {([1, 2, 3, 4, 5] as SleepQuality[]).map((q) => (
              <button key={q} type="button" onClick={() => setQuality(q)}
                style={{ flex: 1, padding: "8px 0", fontSize: 11, fontWeight: 700, borderRadius: "var(--radius-sm)",
                  fontFamily: "inherit", cursor: "pointer", transition: "all 140ms",
                  background: quality === q ? QUALITY_COLORS[q] : "var(--surface-3)",
                  color: quality === q ? "#fff" : "var(--text-faint)",
                  border: quality === q ? `1px solid ${QUALITY_COLORS[q]}` : "1px solid var(--border-2)" }}>
                {q}
              </button>
            ))}
          </div>
          <div style={{ textAlign: "center", fontSize: 11, color: QUALITY_COLORS[quality], marginTop: 4, fontWeight: 600 }}>
            {QUALITY_LABELS[quality]}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 4, fontWeight: 600 }}>Notas (opcional)</div>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="¿Algo que afectó tu sueño?"
            style={{ width: "100%", padding: "8px 10px", fontSize: 12, background: "var(--surface-3)",
              color: "var(--text)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)",
              resize: "none", outline: "none", fontFamily: "inherit" }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-dim)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")} />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Guardar</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function SuenioPage() {
  const sleepEntries = useAppStore((s) => s.sleepEntries);
  const deleteSleepEntry = useAppStore((s) => s.deleteSleepEntry);
  const [showNew, setShowNew] = useState(false);

  const last7 = sleepEntries.slice(0, 7);
  const avgHours = last7.length > 0
    ? Math.round((last7.reduce((s, e) => s + calcHours(e.bedtime, e.wakeTime), 0) / last7.length) * 10) / 10
    : 0;
  const avgQuality = last7.length > 0
    ? Math.round(last7.reduce((s, e) => s + e.quality, 0) / last7.length * 10) / 10
    : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", marginBottom: 4 }}>Sueño</h1>
          <p style={{ fontSize: 13, color: "var(--text-faint)" }}>Registra y analiza tu sueño</p>
        </div>
        <button onClick={() => setShowNew(true)}
          style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700,
            padding: "8px 16px", borderRadius: "var(--radius-md)", fontFamily: "inherit",
            background: "var(--accent-glow)", color: "var(--accent)", border: "1px solid var(--accent-dim)", cursor: "pointer" }}>
          <Plus size={13} /> Registrar
        </button>
      </div>

      {last7.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {[
            { label: "Promedio horas", value: `${avgHours}h`, color: avgHours >= 7 ? "#84cc16" : avgHours >= 5 ? "#fbbf24" : "#f87171" },
            { label: "Calidad promedio", value: `${avgQuality}/5`, color: QUALITY_COLORS[Math.round(avgQuality) as SleepQuality] },
            { label: "Registros", value: sleepEntries.length, color: "var(--accent)" },
          ].map((stat) => (
            <div key={stat.label} style={{ background: "var(--surface-2)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)", padding: "16px", textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: stat.color as string }}>{stat.value}</div>
              <div style={{ fontSize: 10, color: "var(--text-faint)", marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {sleepEntries.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-faint)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Moon size={32} style={{ opacity: 0.3 }} />
          <span style={{ fontSize: 14 }}>Sin registros · empieza a trackear tu sueño</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {sleepEntries.map((entry) => {
            const hours = calcHours(entry.bedtime, entry.wakeTime);
            return (
              <div key={entry.id} style={{ display: "grid", gridTemplateColumns: "120px 1fr auto auto auto",
                alignItems: "center", gap: 12, background: "var(--surface-2)", border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)", padding: "10px 14px" }}>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{entry.date}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: hours >= 7 ? "#84cc16" : "#fbbf24" }}>
                    {hours}h
                  </span>
                  <span style={{ fontSize: 11, color: "var(--text-faint)" }}>
                    {entry.bedtime} → {entry.wakeTime}
                  </span>
                  {entry.notes && <span style={{ fontSize: 11, color: "var(--text-faint)", fontStyle: "italic" }}>{entry.notes}</span>}
                </div>
                <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 9999,
                  background: `${QUALITY_COLORS[entry.quality]}20`, color: QUALITY_COLORS[entry.quality] }}>
                  {QUALITY_LABELS[entry.quality]}
                </span>
                <div style={{ display: "flex", gap: 3 }}>
                  {([1,2,3,4,5] as SleepQuality[]).map((q) => (
                    <div key={q} style={{ width: 6, height: 6, borderRadius: "50%",
                      background: q <= entry.quality ? QUALITY_COLORS[entry.quality] : "var(--surface-4)" }} />
                  ))}
                </div>
                <button onClick={() => deleteSleepEntry(entry.id)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)",
                    display: "flex", padding: 4, transition: "color 120ms" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--red)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-faint)")}>
                  <Trash2 size={12} />
                </button>
              </div>
            );
          })}
        </div>
      )}
      {showNew && <NewSleepModal onClose={() => setShowNew(false)} />}
    </div>
  );
}
