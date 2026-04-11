import { useState } from "react";
import { CalendarDays, Plus, Trash2, Clock, Edit2 } from "lucide-react";
import Modal from "../ui/Modal";
import { Input, Button } from "../ui/FormField";
import { useAppStore } from "../../store/useAppStore";
import type { TimetableSlot } from "../../types";

type Day = keyof Omit<TimetableSlot, "id" | "start" | "end">;

const DAYS: { key: Day; label: string }[] = [
  { key: "Mon", label: "Lun" },
  { key: "Tue", label: "Mar" },
  { key: "Wed", label: "Mié" },
  { key: "Thu", label: "Jue" },
  { key: "Fri", label: "Vie" },
  { key: "Sat", label: "Sáb" },
];

function subjectColor(name: string) {
  const colors = [
    "rgba(132,204,22,0.15)",
    "rgba(96,165,250,0.15)",
    "rgba(167,139,250,0.15)",
    "rgba(251,191,36,0.15)",
    "rgba(248,113,113,0.15)",
    "rgba(34,211,238,0.15)",
  ];
  const borders = [
    "rgba(132,204,22,0.5)",
    "rgba(96,165,250,0.5)",
    "rgba(167,139,250,0.5)",
    "rgba(251,191,36,0.5)",
    "rgba(248,113,113,0.5)",
    "rgba(34,211,238,0.5)",
  ];
  if (!name.trim()) return { bg: "transparent", border: "transparent" };
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
  const idx = hash % colors.length;
  return { bg: colors[idx], border: borders[idx] };
}

// ── Modal editar celda ──────────────────────────────────────────────
function EditCellModal({
  slotId,
  day,
  current,
  onClose,
}: {
  slotId: string;
  day: Day;
  current: string;
  onClose: () => void;
}) {
  const updateSlot = useAppStore((s) => s.updateSlot);
  const courses = useAppStore((s) => s.courses);
  const slot = useAppStore((s) => s.timetable.find((t) => t.id === slotId));
  const [value, setValue] = useState(current);

  function handleSave() {
    updateSlot(slotId, day, value.trim());
    onClose();
  }

  const dayLabel = DAYS.find((d) => d.key === day)?.label ?? day;

  return (
    <Modal
      title={`${dayLabel} · ${slot?.start ?? ""} – ${slot?.end ?? ""}`}
      onClose={onClose}
      width={380}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Input
          label="Nombre de la clase"
          placeholder="Ej: Algoritmos, o vacío para borrar"
          value={value}
          onChange={(e) => setValue(e.target.value)}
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
              Seleccionar ramo:
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              <button
                onClick={() => setValue("")}
                style={{
                  fontSize: 10,
                  padding: "3px 8px",
                  borderRadius: "var(--radius-sm)",
                  border: `1px solid ${value === "" ? "var(--accent-dim)" : "var(--border-2)"}`,
                  background: value === "" ? "var(--accent-glow)" : "none",
                  color: value === "" ? "var(--accent)" : "var(--text-faint)",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                Vacío
              </button>
              {courses.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setValue(c.name)}
                  style={{
                    fontSize: 10,
                    padding: "3px 8px",
                    borderRadius: "var(--radius-sm)",
                    border: `1px solid ${value === c.name ? "var(--accent-dim)" : "var(--border-2)"}`,
                    background:
                      value === c.name ? "var(--accent-glow)" : "none",
                    color:
                      value === c.name ? "var(--accent)" : "var(--text-muted)",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "all 120ms",
                  }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            paddingTop: 4,
          }}
        >
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Guardar
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// ── Modal editar horario del bloque ────────────────────────────────
function EditTimeModal({
  slot,
  onClose,
}: {
  slot: TimetableSlot;
  onClose: () => void;
}) {
  const updateSlotTimes = useAppStore((s) => s.updateSlotTimes);
  const [start, setStart] = useState(slot.start);
  const [end, setEnd] = useState(slot.end);

  function handleSave() {
    if (start && end && start < end) {
      updateSlotTimes(slot.id, start, end);
      onClose();
    }
  }

  return (
    <Modal title="Editar horario del bloque" onClose={onClose} width={320}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Input
            label="Hora inicio"
            type="time"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
          <Input
            label="Hora fin"
            type="time"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </div>
        {start >= end && start && end && (
          <p style={{ fontSize: 11, color: "var(--red)" }}>
            La hora de fin debe ser posterior al inicio.
          </p>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            paddingTop: 4,
          }}
        >
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Guardar
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// ── Modal agregar bloque ───────────────────────────────────────────
function AddSlotModal({ onClose }: { onClose: () => void }) {
  const addTimetableSlot = useAppStore((s) => s.addTimetableSlot);
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("09:30");

  function handleAdd() {
    if (start && end && start < end) {
      addTimetableSlot({
        start,
        end,
        Mon: "",
        Tue: "",
        Wed: "",
        Thu: "",
        Fri: "",
        Sat: "",
      });
      onClose();
    }
  }

  return (
    <Modal title="Nuevo bloque horario" onClose={onClose} width={320}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
          Define el rango horario del nuevo bloque. Luego podrás asignar clases
          a cada día.
        </p>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Input
            label="Hora inicio"
            type="time"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
          <Input
            label="Hora fin"
            type="time"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </div>
        {start >= end && start && end && (
          <p style={{ fontSize: 11, color: "var(--red)" }}>
            La hora de fin debe ser posterior al inicio.
          </p>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            paddingTop: 4,
          }}
        >
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleAdd}>
            Crear bloque
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// ── Componente principal ──────────────────────────────────────────
export default function Timetable() {
  const timetable = useAppStore((s) => s.timetable);
  const deleteTimetableSlot = useAppStore((s) => s.deleteTimetableSlot);

  const [editingCell, setEditingCell] = useState<{
    slotId: string;
    day: Day;
    current: string;
  } | null>(null);
  const [editingTime, setEditingTime] = useState<TimetableSlot | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [hoverRow, setHoverRow] = useState<string | null>(null);

  return (
    <div
      style={{
        background: "var(--surface-2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px 10px",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <CalendarDays size={14} style={{ color: "var(--accent)" }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>
            Horario Semanal
          </span>
          <span style={{ fontSize: 10, color: "var(--text-faint)" }}>
            · clic en celda para editar · clic en hora para cambiarla
          </span>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11,
            fontWeight: 600,
            padding: "5px 10px",
            borderRadius: "var(--radius-sm)",
            background: "var(--accent-glow)",
            color: "var(--accent)",
            border: "1px solid var(--accent-dim)",
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "all 120ms",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "rgba(132,204,22,0.14)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "var(--accent-glow)")
          }
        >
          <Plus size={11} /> Bloque
        </button>
      </div>

      {/* Tabla */}
      <div style={{ overflowX: "auto" }}>
        {timetable.length === 0 ? (
          <div
            style={{
              padding: "40px 0",
              textAlign: "center",
              color: "var(--text-faint)",
              fontSize: 13,
            }}
          >
            <Clock size={24} style={{ margin: "0 auto 10px", opacity: 0.3 }} />
            Sin bloques horarios. Agrega el primero.
          </div>
        ) : (
          <table
            style={{ width: "100%", borderCollapse: "collapse", minWidth: 520 }}
          >
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <th
                  style={{
                    padding: "7px 12px",
                    textAlign: "left",
                    fontSize: 9,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.07em",
                    color: "var(--text-faint)",
                    width: 100,
                  }}
                >
                  Horario
                </th>
                {DAYS.map((d) => (
                  <th
                    key={d.key}
                    style={{
                      padding: "7px 6px",
                      textAlign: "center",
                      fontSize: 9,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.07em",
                      color: "var(--text-faint)",
                    }}
                  >
                    {d.label}
                  </th>
                ))}
                <th style={{ width: 32 }} />
              </tr>
            </thead>
            <tbody>
              {timetable.map((row, ri) => (
                <tr
                  key={row.id}
                  onMouseEnter={() => setHoverRow(row.id)}
                  onMouseLeave={() => setHoverRow(null)}
                  style={{
                    borderBottom:
                      ri < timetable.length - 1
                        ? "1px solid var(--border)"
                        : "none",
                    background:
                      hoverRow === row.id ? "var(--surface-3)" : "transparent",
                    transition: "background 100ms",
                  }}
                >
                  {/* Celda de horario (editable) */}
                  <td
                    onClick={() => setEditingTime(row)}
                    style={{
                      padding: "7px 12px",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color:
                            hoverRow === row.id
                              ? "var(--accent)"
                              : "var(--text)",
                          fontVariantNumeric: "tabular-nums",
                          fontFamily: "var(--font-mono)",
                          transition: "color 100ms",
                        }}
                      >
                        {row.start}
                      </span>
                      <span
                        style={{
                          fontSize: 9,
                          color: "var(--text-faint)",
                          fontVariantNumeric: "tabular-nums",
                          fontFamily: "var(--font-mono)",
                        }}
                      >
                        {row.end}
                      </span>
                    </div>
                    {hoverRow === row.id && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 3,
                          marginTop: 2,
                          fontSize: 9,
                          color: "var(--accent)",
                        }}
                      >
                        <Edit2 size={8} /> editar
                      </div>
                    )}
                  </td>

                  {/* Celdas por día */}
                  {DAYS.map((d) => {
                    const val = row[d.key];
                    const { bg, border } = subjectColor(val);
                    return (
                      <td
                        key={d.key}
                        onClick={() =>
                          setEditingCell({
                            slotId: row.id,
                            day: d.key,
                            current: val,
                          })
                        }
                        style={{
                          padding: "5px 4px",
                          textAlign: "center",
                          cursor: "pointer",
                        }}
                      >
                        {val.trim() ? (
                          <div
                            style={{
                              fontSize: 10,
                              fontWeight: 600,
                              padding: "4px 6px",
                              borderRadius: "var(--radius-sm)",
                              background: bg,
                              border: `1px solid ${border}`,
                              color: "var(--text)",
                              lineHeight: 1.3,
                            }}
                          >
                            {val}
                          </div>
                        ) : (
                          <div
                            style={{
                              height: 26,
                              borderRadius: "var(--radius-sm)",
                              border:
                                hoverRow === row.id
                                  ? "1px dashed var(--border-2)"
                                  : "1px dashed transparent",
                              transition: "border 100ms",
                            }}
                          />
                        )}
                      </td>
                    );
                  })}

                  {/* Botón eliminar fila */}
                  <td style={{ padding: "5px 6px", textAlign: "center" }}>
                    <button
                      onClick={() => deleteTimetableSlot(row.id)}
                      style={{
                        opacity: hoverRow === row.id ? 1 : 0,
                        color: "var(--text-faint)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: 4,
                        display: "flex",
                        transition: "opacity 120ms, color 120ms",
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modales */}
      {editingCell && (
        <EditCellModal
          slotId={editingCell.slotId}
          day={editingCell.day}
          current={editingCell.current}
          onClose={() => setEditingCell(null)}
        />
      )}
      {editingTime && (
        <EditTimeModal
          slot={editingTime}
          onClose={() => setEditingTime(null)}
        />
      )}
      {showAdd && <AddSlotModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}
