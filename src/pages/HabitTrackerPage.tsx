import { useState } from "react";
import { Plus, Trash2, Flame, Check } from "lucide-react";
import Modal from "../components/ui/Modal";
import { Input, Button } from "../components/ui/FormField";
import { useAppStore } from "../store/useAppStore";
import type { Habit } from "../types";

const HABIT_ICONS = ["💪","📚","🏃","🧘","💧","🥗","😴","🎯","✍️","🎵","🌿","🧠"];
const HABIT_COLORS = ["#84cc16","#60a5fa","#a78bfa","#fbbf24","#f87171","#34d399","#fb923c","#22d3ee"];
const TODAY = new Date().toISOString().split("T")[0];

function getStreak(dates: string[]): number {
  if (!dates.includes(TODAY)) return 0;
  let streak = 0;
  let d = new Date();
  while (true) {
    const s = d.toISOString().split("T")[0];
    if (dates.includes(s)) { streak++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return streak;
}

function getLast7(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split("T")[0];
  });
}

function NewHabitModal({ onClose }: { onClose: () => void }) {
  const addHabit = useAppStore((s) => s.addHabit);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(HABIT_ICONS[0]);
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    addHabit({ name: name.trim(), icon, color, frequency, completedDates: [] });
    onClose();
  }

  return (
    <Modal title="Nuevo hábito" onClose={onClose} width={400}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Input label="Nombre del hábito" required placeholder="Ej: Leer 30 min" value={name} onChange={(e) => setName(e.target.value)} />
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 6, fontWeight: 600 }}>Ícono</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {HABIT_ICONS.map((ic) => (
              <button key={ic} type="button" onClick={() => setIcon(ic)}
                style={{ width: 34, height: 34, borderRadius: "var(--radius-sm)", fontSize: 16, cursor: "pointer",
                  border: icon === ic ? "2px solid var(--accent)" : "2px solid transparent",
                  background: icon === ic ? "var(--accent-glow)" : "var(--surface-3)" }}>
                {ic}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 6, fontWeight: 600 }}>Color</div>
          <div style={{ display: "flex", gap: 6 }}>
            {HABIT_COLORS.map((c) => (
              <button key={c} type="button" onClick={() => setColor(c)}
                style={{ width: 22, height: 22, borderRadius: "50%", background: c, cursor: "pointer",
                  border: color === c ? "2px solid var(--text)" : "2px solid transparent" }} />
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 6, fontWeight: 600 }}>Frecuencia</div>
          <div style={{ display: "flex", gap: 6 }}>
            {(["daily", "weekly"] as const).map((f) => (
              <button key={f} type="button" onClick={() => setFrequency(f)}
                style={{ fontSize: 11, padding: "4px 12px", borderRadius: "var(--radius-sm)", fontFamily: "inherit", cursor: "pointer",
                  border: frequency === f ? "1px solid var(--accent-dim)" : "1px solid var(--border-2)",
                  background: frequency === f ? "var(--accent-glow)" : "var(--surface-3)",
                  color: frequency === f ? "var(--accent)" : "var(--text-muted)" }}>
                {f === "daily" ? "Diario" : "Semanal"}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Crear hábito</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function HabitTrackerPage() {
  const habits = useAppStore((s) => s.habits);
  const toggleHabit = useAppStore((s) => s.toggleHabit);
  const deleteHabit = useAppStore((s) => s.deleteHabit);
  const [showNew, setShowNew] = useState(false);
  const last7 = getLast7();
  const days = ["D","L","M","X","J","V","S"];

  const completedToday = habits.filter((h) => h.completedDates.includes(TODAY)).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", marginBottom: 4 }}>Habit Tracker</h1>
          <p style={{ fontSize: 13, color: "var(--text-faint)" }}>
            {completedToday} / {habits.length} hábitos completados hoy
          </p>
        </div>
        <button onClick={() => setShowNew(true)}
          style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700,
            padding: "8px 16px", borderRadius: "var(--radius-md)", fontFamily: "inherit",
            background: "var(--accent-glow)", color: "var(--accent)", border: "1px solid var(--accent-dim)", cursor: "pointer" }}>
          <Plus size={13} /> Nuevo hábito
        </button>
      </div>

      {habits.length > 0 && (
        <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)", padding: "14px 16px" }}>
          <div style={{ height: 6, background: "var(--surface-4)", borderRadius: 9999, overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 9999, transition: "width 0.5s ease",
              width: `${habits.length > 0 ? (completedToday / habits.length) * 100 : 0}%`,
              background: "var(--accent)" }} />
          </div>
        </div>
      )}

      {habits.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-faint)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 40 }}>🌱</span>
          <span style={{ fontSize: 14 }}>Sin hábitos aún · crea el primero</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {/* Header días */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto auto auto auto auto auto", gap: 8,
            alignItems: "center", paddingRight: 8 }}>
            <div />
            {last7.map((d, i) => (
              <div key={d} style={{ width: 28, textAlign: "center", fontSize: 9, fontWeight: 700,
                color: d === TODAY ? "var(--accent)" : "var(--text-faint)", textTransform: "uppercase" }}>
                {days[new Date(d + "T12:00:00").getDay()]}
              </div>
            ))}
            <div style={{ width: 28 }} />
            <div style={{ width: 28 }} />
          </div>

          {habits.map((habit) => {
            const streak = getStreak(habit.completedDates);
            const doneToday = habit.completedDates.includes(TODAY);
            return (
              <div key={habit.id} style={{ display: "grid",
                gridTemplateColumns: "1fr auto auto auto auto auto auto auto auto",
                gap: 8, alignItems: "center",
                background: "var(--surface-2)", border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)", padding: "10px 8px 10px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{habit.icon}</span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text)" }}>{habit.name}</div>
                    {streak > 0 && (
                      <div style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 10, color: "#fb923c" }}>
                        <Flame size={10} /> {streak} días
                      </div>
                    )}
                  </div>
                </div>
                {last7.map((d) => {
                  const done = habit.completedDates.includes(d);
                  const isToday = d === TODAY;
                  return (
                    <button key={d} onClick={() => isToday && toggleHabit(habit.id, d)}
                      style={{ width: 28, height: 28, borderRadius: "var(--radius-sm)", display: "flex",
                        alignItems: "center", justifyContent: "center", border: "none",
                        cursor: isToday ? "pointer" : "default", transition: "all 140ms",
                        background: done ? habit.color : isToday ? "var(--surface-3)" : "transparent",
                        opacity: isToday || done ? 1 : 0.4 }}>
                      {done && <Check size={12} color="#fff" strokeWidth={3} />}
                    </button>
                  );
                })}
                <button onClick={() => toggleHabit(habit.id, TODAY)}
                  style={{ width: 28, height: 28, borderRadius: "var(--radius-sm)", display: "flex",
                    alignItems: "center", justifyContent: "center", fontFamily: "inherit",
                    fontSize: 10, fontWeight: 700, cursor: "pointer", transition: "all 140ms",
                    border: `1px solid ${doneToday ? habit.color : "var(--border-2)"}`,
                    background: doneToday ? habit.color : "var(--surface-3)",
                    color: doneToday ? "#fff" : "var(--text-muted)" }}>
                  {doneToday ? "✓" : "·"}
                </button>
                <button onClick={() => deleteHabit(habit.id)}
                  style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
                    background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)",
                    transition: "color 120ms" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--red)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-faint)")}>
                  <Trash2 size={12} />
                </button>
              </div>
            );
          })}
        </div>
      )}
      {showNew && <NewHabitModal onClose={() => setShowNew(false)} />}
    </div>
  );
}
