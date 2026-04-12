import { useState } from "react";
import { Plus, Trash2, Dumbbell } from "lucide-react";
import Modal from "../components/ui/Modal";
import { Input, Button } from "../components/ui/FormField";
import { useAppStore } from "../store/useAppStore";
import type { WorkoutType } from "../types";

const WORKOUT_TYPES: { key: WorkoutType; label: string; icon: string; color: string }[] = [
  { key: "cardio",       label: "Cardio",        icon: "🏃", color: "#60a5fa" },
  { key: "fuerza",       label: "Fuerza",         icon: "💪", color: "#f87171" },
  { key: "flexibilidad", label: "Flexibilidad",   icon: "🧘", color: "#a78bfa" },
  { key: "deportes",     label: "Deportes",       icon: "⚽", color: "#34d399" },
  { key: "otro",         label: "Otro",           icon: "🎯", color: "#fbbf24" },
];

function NewWorkoutModal({ onClose }: { onClose: () => void }) {
  const addWorkout = useAppStore((s) => s.addWorkout);
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [type, setType] = useState<WorkoutType>("fuerza");
  const [duration, setDuration] = useState("60");
  const [notes, setNotes] = useState("");
  const [exercises, setExercises] = useState<{ name: string; sets: string; reps: string; weight: string }[]>([]);

  function addExercise() {
    setExercises((ex) => [...ex, { name: "", sets: "3", reps: "12", weight: "" }]);
  }
  function removeExercise(i: number) {
    setExercises((ex) => ex.filter((_, idx) => idx !== i));
  }
  function updateExercise(i: number, field: string, val: string) {
    setExercises((ex) => ex.map((e, idx) => idx === i ? { ...e, [field]: val } : e));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    addWorkout({
      date, type, duration: Number(duration), notes,
      exercises: exercises
        .filter((ex) => ex.name.trim())
        .map((ex) => ({
          id: Math.random().toString(36).slice(2),
          name: ex.name.trim(),
          sets: Array.from({ length: Number(ex.sets) || 1 }, () => ({
            reps: Number(ex.reps) || undefined,
            weight: ex.weight ? Number(ex.weight) : undefined,
          })),
        })),
    });
    onClose();
  }

  const wt = WORKOUT_TYPES.find((t) => t.key === type)!;

  return (
    <Modal title="Registrar entreno" onClose={onClose} width={480}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Input label="Fecha" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          <Input label="Duración (min)" type="number" required min="1" value={duration} onChange={(e) => setDuration(e.target.value)} />
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 6, fontWeight: 600 }}>Tipo</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {WORKOUT_TYPES.map((t) => (
              <button key={t.key} type="button" onClick={() => setType(t.key)}
                style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, padding: "5px 10px",
                  borderRadius: "var(--radius-sm)", fontFamily: "inherit", cursor: "pointer", transition: "all 140ms",
                  border: type === t.key ? `1px solid ${t.color}` : "1px solid var(--border-2)",
                  background: type === t.key ? `${t.color}20` : "var(--surface-3)",
                  color: type === t.key ? t.color : "var(--text-muted)" }}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <div style={{ fontSize: 11, color: "var(--text-faint)", fontWeight: 600 }}>Ejercicios</div>
            <button type="button" onClick={addExercise}
              style={{ fontSize: 10, color: "var(--accent)", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
              + Agregar
            </button>
          </div>
          {exercises.length === 0 && (
            <div style={{ fontSize: 11, color: "var(--text-faint)", padding: "8px 0", textAlign: "center" }}>
              Sin ejercicios · puedes agregar o dejar vacío
            </div>
          )}
          {exercises.map((ex, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 50px 50px 60px auto",
              gap: 6, marginBottom: 6, alignItems: "end" }}>
              <input value={ex.name} onChange={(e) => updateExercise(i, "name", e.target.value)}
                placeholder="Ejercicio" style={{ padding: "6px 8px", fontSize: 11, background: "var(--surface-3)",
                  color: "var(--text)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
                  outline: "none", fontFamily: "inherit" }} />
              <input value={ex.sets} onChange={(e) => updateExercise(i, "sets", e.target.value)}
                placeholder="Sets" type="number" min="1" style={{ padding: "6px 6px", fontSize: 11, background: "var(--surface-3)",
                  color: "var(--text)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
                  outline: "none", fontFamily: "inherit", textAlign: "center" }} />
              <input value={ex.reps} onChange={(e) => updateExercise(i, "reps", e.target.value)}
                placeholder="Reps" type="number" min="1" style={{ padding: "6px 6px", fontSize: 11, background: "var(--surface-3)",
                  color: "var(--text)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
                  outline: "none", fontFamily: "inherit", textAlign: "center" }} />
              <input value={ex.weight} onChange={(e) => updateExercise(i, "weight", e.target.value)}
                placeholder="kg" type="number" min="0" style={{ padding: "6px 6px", fontSize: 11, background: "var(--surface-3)",
                  color: "var(--text)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
                  outline: "none", fontFamily: "inherit", textAlign: "center" }} />
              <button type="button" onClick={() => removeExercise(i)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)", padding: 4 }}>
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 4, fontWeight: 600 }}>Notas</div>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="¿Cómo fue el entreno?"
            style={{ width: "100%", padding: "8px 10px", fontSize: 12, background: "var(--surface-3)",
              color: "var(--text)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)",
              resize: "none", outline: "none", fontFamily: "inherit" }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-dim)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")} />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Guardar entreno</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function WorkoutPage() {
  const workouts = useAppStore((s) => s.workouts);
  const deleteWorkout = useAppStore((s) => s.deleteWorkout);
  const [showNew, setShowNew] = useState(false);

  const totalMins = workouts.reduce((s, w) => s + w.duration, 0);
  const thisWeek = workouts.filter((w) => {
    const d = new Date(w.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return d >= weekAgo;
  }).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", marginBottom: 4 }}>Workout</h1>
          <p style={{ fontSize: 13, color: "var(--text-faint)" }}>Registra tus entrenamientos</p>
        </div>
        <button onClick={() => setShowNew(true)}
          style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700,
            padding: "8px 16px", borderRadius: "var(--radius-md)", fontFamily: "inherit",
            background: "var(--accent-glow)", color: "var(--accent)", border: "1px solid var(--accent-dim)", cursor: "pointer" }}>
          <Plus size={13} /> Registrar
        </button>
      </div>

      {workouts.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {[
            { label: "Total entrenos", value: workouts.length },
            { label: "Esta semana", value: thisWeek },
            { label: "Horas totales", value: `${Math.round(totalMins / 60 * 10) / 10}h` },
          ].map((s) => (
            <div key={s.label} style={{ background: "var(--surface-2)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)", padding: "16px", textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: "var(--accent)" }}>{s.value}</div>
              <div style={{ fontSize: 10, color: "var(--text-faint)", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {workouts.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-faint)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Dumbbell size={32} style={{ opacity: 0.3 }} />
          <span style={{ fontSize: 14 }}>Sin entrenamientos · ¡empieza hoy!</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {workouts.map((w) => {
            const wt = WORKOUT_TYPES.find((t) => t.key === w.type)!;
            return (
              <div key={w.id} style={{ background: "var(--surface-2)", border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)", padding: "12px 14px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "auto 1fr auto auto", gap: 12, alignItems: "center" }}>
                  <span style={{ fontSize: 24 }}>{wt.icon}</span>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{wt.label}</span>
                      <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 9999,
                        background: `${wt.color}20`, color: wt.color }}>{w.duration} min</span>
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-faint)" }}>{w.date}</div>
                    {w.exercises.length > 0 && (
                      <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 4 }}>
                        {w.exercises.map((ex) => ex.name).join(" · ")}
                      </div>
                    )}
                  </div>
                  {w.notes && <span style={{ fontSize: 11, color: "var(--text-faint)", fontStyle: "italic", maxWidth: 150 }}>{w.notes}</span>}
                  <button onClick={() => deleteWorkout(w.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)", display: "flex", padding: 4, transition: "color 120ms" }}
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
      {showNew && <NewWorkoutModal onClose={() => setShowNew(false)} />}
    </div>
  );
}
