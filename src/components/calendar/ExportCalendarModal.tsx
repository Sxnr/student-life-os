import { useState } from "react";
import { Download } from "lucide-react";
import Modal from "../ui/Modal";
import { Button } from "../ui/FormField";
import { useAppStore } from "../../store/useAppStore";
import { buildCalendar, downloadCalendar } from "../../lib/ics";
import { localISODate } from "../../lib/dates";

/** Descarga un .ics con tareas, eventos y el horario semanal. */
export default function ExportCalendarModal({ onClose }: { onClose: () => void }) {
  const tasks = useAppStore((s) => s.tasks);
  const events = useAppStore((s) => s.events);
  const timetable = useAppStore((s) => s.timetable);
  const reminders = useAppStore((s) => s.reminders);

  const [withTasks, setWithTasks] = useState(true);
  const [withEvents, setWithEvents] = useState(true);
  const [withClasses, setWithClasses] = useState(true);
  const [withReminders, setWithReminders] = useState(true);
  // Fin de semestre por defecto: ~4 meses desde hoy
  const [semesterEnd, setSemesterEnd] = useState(() => localISODate(120));

  const pendingTasks = tasks.filter((t) => t.due && t.status !== "done").length;
  const classCount = timetable.reduce(
    (n, s) => n + (["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const).filter((d) => s[d]?.trim()).length,
    0,
  );
  const datedReminders = reminders.filter((r) => r.dueAt).length;
  const nothing =
    !(withTasks && pendingTasks) &&
    !(withEvents && events.length) &&
    !(withClasses && classCount) &&
    !(withReminders && datedReminders);

  function handleExport() {
    downloadCalendar(
      buildCalendar({
        tasks: withTasks ? tasks : [],
        events: withEvents ? events : [],
        reminders: withReminders ? reminders : [],
        timetable: withClasses ? timetable : [],
        semesterEnd: withClasses ? semesterEnd : undefined,
      }),
    );
    onClose();
  }

  return (
    <Modal title="Exportar a Google Calendar" onClose={onClose} width={460}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6, textWrap: "pretty" }}>
          Descarga un archivo <strong>.ics</strong> e impórtalo en Google Calendar (también sirve para Apple Calendar y
          Outlook).
        </p>

        <fieldset style={{ border: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          <legend style={{ fontSize: 11, fontWeight: 700, color: "var(--text-faint)", marginBottom: 6 }}>Incluir</legend>
          <Check checked={withTasks} onChange={setWithTasks} label={`Entregas pendientes (${pendingTasks})`} />
          <Check checked={withEvents} onChange={setWithEvents} label={`Eventos del calendario (${events.length})`} />
          <Check checked={withReminders} onChange={setWithReminders} label={`Recordatorios con hora (${datedReminders})`} />
          <Check checked={withClasses} onChange={setWithClasses} label={`Horario semanal (${classCount} clases por semana)`} />
          {withClasses && (
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text-muted)", paddingLeft: 24 }}>
              Repetir hasta
              <input
                type="date"
                value={semesterEnd}
                min={localISODate()}
                onChange={(e) => setSemesterEnd(e.target.value)}
                style={{
                  background: "var(--surface-3)",
                  border: "1px solid var(--border-2)",
                  borderRadius: "var(--radius-sm)",
                  color: "var(--text)",
                  padding: "3px 6px",
                  fontFamily: "inherit",
                  fontSize: 12,
                  colorScheme: "dark",
                }}
              />
              <span style={{ color: "var(--text-faint)" }}>(fin de semestre)</span>
            </label>
          )}
        </fieldset>

        <ol style={{ margin: 0, paddingLeft: 18, fontSize: 11, color: "var(--text-faint)", lineHeight: 1.7 }}>
          <li>Descarga el archivo.</li>
          <li>
            En Google Calendar: <strong>Configuración → Importar y exportar → Importar</strong>.
          </li>
          <li>Elige el archivo y el calendario de destino. Tip: crea un calendario "Universidad" para poder ocultarlo o borrarlo de una vez.</li>
        </ol>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleExport} disabled={nothing}>
            <Download size={13} style={{ marginRight: 6, verticalAlign: "-2px" }} />
            Descargar .ics
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function Check({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text)", cursor: "pointer" }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ accentColor: "var(--accent)", width: 16, height: 16 }}
      />
      {label}
    </label>
  );
}
