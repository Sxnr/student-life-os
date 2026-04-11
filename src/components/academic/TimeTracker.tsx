import { useState, useEffect, useRef } from "react";
import { Play, Pause, Square, Trash2, Clock } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";

function fmt(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function fmtDuration(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

const TODAY = new Date().toISOString().split("T")[0];

function getWeekStart() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().split("T")[0];
}

// Colores para hasta 8 materias
const SUBJECT_COLORS = [
  "#84cc16",
  "#60a5fa",
  "#a78bfa",
  "#fbbf24",
  "#f87171",
  "#34d399",
  "#fb923c",
  "#22d3ee",
];

export default function TimeTracker() {
  const courses = useAppStore((s) => s.courses);
  const timeEntries = useAppStore((s) => s.timeEntries);
  const addTimeEntry = useAppStore((s) => s.addTimeEntry);
  const deleteTimeEntry = useAppStore((s) => s.deleteTimeEntry);

  const [subject, setSubject] = useState(courses[0]?.name ?? "");
  const [note, setNote] = useState("");
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Subject fallback if courses change
  useEffect(() => {
    if (!subject && courses.length > 0) setSubject(courses[0].name);
  }, [courses]);

  // Timer tick
  useEffect(() => {
    if (running && !paused) {
      intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, paused]);

  function handleStart() {
    setRunning(true);
    setPaused(false);
  }
  function handlePause() {
    setPaused((p) => !p);
  }
  function handleStop() {
    if (elapsed > 0 && subject) {
      addTimeEntry({
        subject,
        date: TODAY,
        duration: elapsed,
        note: note.trim(),
      });
    }
    setRunning(false);
    setPaused(false);
    setElapsed(0);
    setNote("");
  }

  // Sesiones de hoy
  const todaySessions = timeEntries.filter((e) => e.date === TODAY);
  const todayTotal = todaySessions.reduce((a, b) => a + b.duration, 0);

  // Totales esta semana por materia
  const weekStart = getWeekStart();
  const weekEntries = timeEntries.filter((e) => e.date >= weekStart);
  const weekBySubject: Record<string, number> = {};
  weekEntries.forEach((e) => {
    weekBySubject[e.subject] = (weekBySubject[e.subject] ?? 0) + e.duration;
  });
  const weekSubjects = Object.entries(weekBySubject).sort(
    (a, b) => b[1] - a[1],
  );
  const weekMax = weekSubjects[0]?.[1] ?? 1;

  // Asignar colores fijos por índice de course
  function colorForSubject(name: string) {
    const idx = courses.findIndex((c) => c.name === name);
    return SUBJECT_COLORS[idx >= 0 ? idx % SUBJECT_COLORS.length : 0];
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* ── Timer card ── */}
      <div
        style={{
          background: "var(--surface-2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: "20px 20px 16px",
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: "var(--text-muted)",
            marginBottom: 16,
          }}
        >
          Sesión activa
        </div>

        {/* Selector de ramo */}
        {!running && (
          <div style={{ marginBottom: 14 }}>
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
            {courses.length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--text-faint)" }}>
                Agrega ramos en la sección Courses primero.
              </p>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {courses.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSubject(c.name)}
                    style={{
                      fontSize: 11,
                      padding: "4px 10px",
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
                      fontWeight: subject === c.name ? 700 : 400,
                    }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Display del timer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px 0",
          }}
        >
          <div style={{ textAlign: "center" }}>
            {running && (
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "var(--accent)",
                  marginBottom: 6,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                {paused ? "⏸ Pausado" : "▶ Registrando"} · {subject}
              </div>
            )}
            <div
              style={{
                fontSize: 52,
                fontWeight: 800,
                letterSpacing: "-2px",
                fontVariantNumeric: "tabular-nums",
                fontFamily: "var(--font-mono)",
                color: running && !paused ? "var(--text)" : "var(--text-muted)",
                transition: "color 200ms",
              }}
            >
              {fmt(elapsed)}
            </div>
          </div>
        </div>

        {/* Nota (solo cuando está corriendo) */}
        {running && (
          <div style={{ marginBottom: 14 }}>
            <input
              placeholder="Nota opcional (ej: Repasé árboles B+)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{
                width: "100%",
                padding: "7px 10px",
                fontSize: 12,
                background: "var(--surface-3)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                color: "var(--text)",
                fontFamily: "inherit",
                outline: "none",
              }}
            />
          </div>
        )}

        {/* Botones */}
        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
          {!running ? (
            <button
              onClick={handleStart}
              disabled={!subject}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                padding: "10px 24px",
                fontSize: 13,
                fontWeight: 700,
                borderRadius: "var(--radius-md)",
                background: subject ? "var(--accent)" : "var(--surface-3)",
                color: subject ? "#000" : "var(--text-faint)",
                border: "none",
                cursor: subject ? "pointer" : "default",
                fontFamily: "inherit",
                transition: "all 140ms",
              }}
            >
              <Play size={14} /> Iniciar sesión
            </button>
          ) : (
            <>
              <button
                onClick={handlePause}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 18px",
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: "var(--radius-md)",
                  background: "var(--surface-3)",
                  color: paused ? "var(--accent)" : "var(--text-muted)",
                  border: "1px solid var(--border-2)",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  transition: "all 120ms",
                }}
              >
                {paused ? <Play size={13} /> : <Pause size={13} />}
                {paused ? "Continuar" : "Pausar"}
              </button>
              <button
                onClick={handleStop}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 18px",
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: "var(--radius-md)",
                  background: "rgba(248,113,113,0.1)",
                  color: "var(--red)",
                  border: "1px solid rgba(248,113,113,0.3)",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  transition: "all 120ms",
                }}
              >
                <Square size={13} /> Detener y guardar
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Hoy ── */}
      <div
        style={{
          background: "var(--surface-2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "12px 16px 10px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <Clock size={13} style={{ color: "var(--accent)" }} />
            <span
              style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}
            >
              Sesiones de hoy
            </span>
          </div>
          {todayTotal > 0 && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "var(--accent)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              Total: {fmtDuration(todayTotal)}
            </span>
          )}
        </div>

        <div style={{ padding: "8px 0" }}>
          {todaySessions.length === 0 ? (
            <div
              style={{
                padding: "20px 16px",
                textAlign: "center",
                fontSize: 12,
                color: "var(--text-faint)",
              }}
            >
              Sin sesiones registradas hoy.
            </div>
          ) : (
            todaySessions.map((entry) => {
              const color = colorForSubject(entry.subject);
              return (
                <div
                  key={entry.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 16px",
                    transition: "background 100ms",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--surface-3)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: color,
                      flexShrink: 0,
                      boxShadow: `0 0 5px ${color}88`,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "var(--text)",
                      }}
                    >
                      {entry.subject}
                    </div>
                    {entry.note && (
                      <div
                        style={{
                          fontSize: 10,
                          color: "var(--text-faint)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {entry.note}
                      </div>
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color,
                      flexShrink: 0,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {fmtDuration(entry.duration)}
                  </span>
                  <button
                    onClick={() => deleteTimeEntry(entry.id)}
                    style={{
                      color: "var(--text-faint)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 3,
                      display: "flex",
                      transition: "color 120ms",
                      flexShrink: 0,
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
              );
            })
          )}
        </div>
      </div>

      {/* ── Esta semana ── */}
      {weekSubjects.length > 0 && (
        <div
          style={{
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)",
            padding: "14px 16px",
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: "var(--text-muted)",
              marginBottom: 12,
              textTransform: "uppercase",
              letterSpacing: "0.07em",
            }}
          >
            Esta semana
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {weekSubjects.map(([name, total]) => {
              const color = colorForSubject(name);
              const pct = (total / weekMax) * 100;
              return (
                <div key={name}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 11,
                      marginBottom: 4,
                    }}
                  >
                    <span style={{ color: "var(--text-muted)" }}>{name}</span>
                    <span
                      style={{
                        color,
                        fontWeight: 700,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {fmtDuration(total)}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 4,
                      background: "var(--surface-4)",
                      borderRadius: 9999,
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        borderRadius: 9999,
                        width: `${pct}%`,
                        background: color,
                        transition: "width 0.5s ease",
                        boxShadow: `0 0 6px ${color}66`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
