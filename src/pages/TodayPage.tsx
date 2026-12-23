import { useEffect, useState } from "react";
import {
  AlarmClock,
  Bell,
  CalendarDays,
  CalendarPlus,
  Check,
  ClipboardList,
  GraduationCap,
  Layers,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import type { Page } from "../types";
import { localISODate } from "../lib/dates";
import { classesToday, dueTasks, greeting, habitsForToday, upcomingEvents } from "../lib/today";
import type { ClassToday, DueTask } from "../lib/today";
import { cardsDueCount } from "../lib/srs";
import { googleCalendarUrl } from "../lib/ics";
import { notificationPermission, requestNotifications, notify } from "../lib/notify";
import { formatReminderDate, isOverdue, sortReminders } from "../lib/reminders";

const WHEN_LABEL: Record<DueTask["when"], { text: string; color: string }> = {
  overdue: { text: "Vencida", color: "var(--red)" },
  today: { text: "Hoy", color: "var(--amber)" },
  tomorrow: { text: "Mañana", color: "var(--blue)" },
  soon: { text: "Pronto", color: "var(--text-faint)" },
};

const CLASS_STATE: Record<ClassToday["state"], { text: string; color: string } | null> = {
  past: null,
  now: { text: "Ahora", color: "var(--accent)" },
  next: { text: "Siguiente", color: "var(--blue)" },
  later: null,
};

const URGENCY_COLOR = { urgent: "var(--red)", soon: "var(--amber)", normal: "var(--accent)" };

/** Re-render cada minuto para que "Ahora / Siguiente" se mantenga al día. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function relativeDay(date: string, now: Date): string {
  if (date === localISODate(0, now)) return "Hoy";
  if (date === localISODate(1, now)) return "Mañana";
  return new Date(`${date}T12:00`).toLocaleDateString("es-CL", { weekday: "long", day: "numeric" });
}

export default function TodayPage({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const now = useNow();
  const today = localISODate(0, now);

  const timetable = useAppStore((s) => s.timetable);
  const tasks = useAppStore((s) => s.tasks);
  const events = useAppStore((s) => s.events);
  const habits = useAppStore((s) => s.habits);
  const reminders = useAppStore((s) => s.reminders);
  const decks = useAppStore((s) => s.flashDecks);
  const setTaskStatus = useAppStore((s) => s.setTaskStatus);
  const toggleHabit = useAppStore((s) => s.toggleHabit);

  const classes = classesToday(timetable, now);
  const due = dueTasks(tasks, now);
  const upcoming = upcomingEvents(events, now);
  const todayHabits = habitsForToday(habits, now);
  const cardsDue = cardsDueCount(decks, today);
  const pendingHabits = todayHabits.filter((h) => !h.done).length;
  const urgentReminders = sortReminders(reminders);

  const summary = [
    classes.filter((c) => c.state !== "past").length && `${classes.filter((c) => c.state !== "past").length} clases por delante`,
    due.length && `${due.length} entregas cerca`,
    pendingHabits && `${pendingHabits} hábitos pendientes`,
  ].filter(Boolean);

  const dateLabel = now.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1100 }}>
      <header>
        <div style={{ fontSize: 12, color: "var(--text-faint)", textTransform: "capitalize" }}>{dateLabel}</div>
        <h1 style={{ margin: "4px 0 6px", fontSize: 24, fontWeight: 700, color: "var(--text)", textWrap: "balance" }}>
          {greeting(now)} 👋
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)", textWrap: "pretty" }}>
          {summary.length ? `Tienes ${summary.join(", ")}.` : "Día despejado: nada urgente por ahora."}
        </p>
        <NotificationsPrompt />
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 16,
          alignItems: "start",
        }}
      >
        <Card title="Clases de hoy" icon={GraduationCap} onMore={() => onNavigate("academic")}>
          {classes.length === 0 ? (
            <Empty text={now.getDay() === 0 ? "Domingo: sin clases." : "No tienes clases hoy."} />
          ) : (
            classes.map((c) => {
              const badge = CLASS_STATE[c.state];
              return (
                <Row key={c.id} dim={c.state === "past"}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)", width: 88, flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>
                    {c.start}–{c.end}
                  </span>
                  <span style={{ flex: 1, fontSize: 13 }}>{c.subject}</span>
                  {badge && <Pill color={badge.color}>{badge.text}</Pill>}
                </Row>
              );
            })
          )}
        </Card>

        <Card title="Entregas" icon={ClipboardList} onMore={() => onNavigate("tasks")}>
          {due.length === 0 ? (
            <Empty text="Sin entregas en los próximos 3 días." />
          ) : (
            due.map(({ task, when }) => (
              <Row key={task.id}>
                <CheckButton
                  checked={false}
                  label={`Marcar "${task.name}" como terminada`}
                  onClick={() => setTaskStatus(task.id, "done")}
                />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 13 }}>{task.name}</span>
                  {task.subject && <span style={{ fontSize: 11, color: "var(--text-faint)" }}>{task.subject}</span>}
                </span>
                <Pill color={WHEN_LABEL[when].color}>{WHEN_LABEL[when].text}</Pill>
              </Row>
            ))
          )}
        </Card>

        <Card title="Hábitos" icon={Sparkles} onMore={() => onNavigate("habit-tracker")}>
          {todayHabits.length === 0 ? (
            <Empty text="Aún no tienes hábitos. Crea uno en Hábitos." />
          ) : (
            todayHabits.map(({ habit, done }) => (
              <Row key={habit.id}>
                <CheckButton
                  checked={done}
                  label={`${done ? "Desmarcar" : "Marcar"} ${habit.name}`}
                  onClick={() => toggleHabit(habit.id, today)}
                />
                <span style={{ flex: 1, fontSize: 13, textDecoration: done ? "line-through" : "none", color: done ? "var(--text-faint)" : "var(--text)" }}>
                  {habit.icon} {habit.name}
                </span>
                {habit.frequency === "weekly" && <Pill color="var(--text-faint)">Semanal</Pill>}
              </Row>
            ))
          )}
        </Card>

        <Card title="Próximos eventos" icon={CalendarDays} onMore={() => onNavigate("calendar")}>
          {upcoming.length === 0 ? (
            <Empty text="Nada en el calendario para hoy ni los próximos 2 días." />
          ) : (
            upcoming.map((e) => (
              <Row key={e.id}>
                <span style={{ fontSize: 11, color: "var(--text-faint)", width: 88, flexShrink: 0, textTransform: "capitalize" }}>
                  {relativeDay(e.date, now)}
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 13 }}>{e.title}</span>
                  {e.description && <span style={{ fontSize: 11, color: "var(--text-faint)" }}>{e.description}</span>}
                </span>
                <a
                  href={googleCalendarUrl(e.title, e.date, e.description)}
                  target="_blank"
                  rel="noreferrer"
                  title="Agregar a Google Calendar"
                  aria-label={`Agregar ${e.title} a Google Calendar`}
                  style={{ color: "var(--text-faint)", display: "flex", padding: 4 }}
                >
                  <CalendarPlus size={14} />
                </a>
              </Row>
            ))
          )}
        </Card>

        <Card title="Recordatorios" icon={Bell}>
          {urgentReminders.length === 0 ? (
            <Empty text="Sin recordatorios." />
          ) : (
            urgentReminders.slice(0, 5).map((r) => (
              <Row key={r.id}>
                <span style={{ width: 6, height: 6, borderRadius: 3, background: URGENCY_COLOR[r.urgency], flexShrink: 0 }} aria-hidden />
                <span style={{ flex: 1, fontSize: 13 }}>{r.title}</span>
                <span style={{ fontSize: 11, color: isOverdue(r, now) ? "var(--red)" : "var(--text-faint)" }}>
                  {formatReminderDate(r, now)}
                </span>
              </Row>
            ))
          )}
        </Card>

        <Card title="Repaso" icon={Layers} onMore={() => onNavigate("flashcards")}>
          {cardsDue === 0 ? (
            <Empty text="No tienes tarjetas pendientes de repaso hoy." />
          ) : (
            <Row>
              <AlarmClock size={16} style={{ color: "var(--accent)" }} aria-hidden />
              <span style={{ flex: 1, fontSize: 13 }}>
                {cardsDue} {cardsDue === 1 ? "tarjeta" : "tarjetas"} por repasar
              </span>
              <button onClick={() => onNavigate("flashcards")} style={linkButton}>
                Repasar
              </button>
            </Row>
          )}
        </Card>
      </div>
    </div>
  );
}

// ── Piezas ────────────────────────────────────────────────────────────────
function NotificationsPrompt() {
  const [permission, setPermission] = useState(notificationPermission);
  if (permission === "granted" || permission === "unsupported") return null;

  async function enable() {
    const ok = await requestNotifications();
    setPermission(notificationPermission());
    if (ok) notify("Avisos activados", "Te avisaremos de entregas y eventos mientras la app esté abierta.");
  }

  return (
    <div
      style={{
        marginTop: 12,
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 12px",
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--border)",
        background: "var(--surface)",
        fontSize: 12,
        color: "var(--text-muted)",
      }}
    >
      <Bell size={14} style={{ color: "var(--accent)" }} aria-hidden />
      {permission === "denied" ? (
        <span>Los avisos están bloqueados. Actívalos desde la configuración del sitio en tu navegador.</span>
      ) : (
        <>
          <span>Recibe avisos de entregas y eventos (mientras la app esté abierta).</span>
          <button onClick={enable} style={{ ...linkButton, color: "var(--accent)" }}>
            Activar avisos
          </button>
        </>
      )}
    </div>
  );
}

function Card({
  title,
  icon: Icon,
  onMore,
  children,
}: {
  title: string;
  icon: LucideIcon;
  onMore?: () => void;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        padding: 16,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <Icon size={15} style={{ color: "var(--accent)" }} aria-hidden />
        <h2 style={{ margin: 0, flex: 1, fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{title}</h2>
        {onMore && (
          <button onClick={onMore} style={linkButton}>
            Ver todo
          </button>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>{children}</div>
    </section>
  );
}

function Row({ children, dim }: { children: React.ReactNode; dim?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "7px 4px",
        borderRadius: "var(--radius-md)",
        color: "var(--text)",
        opacity: dim ? 0.45 : 1,
      }}
    >
      {children}
    </div>
  );
}

function Pill({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        color,
        border: `1px solid ${color}`,
        borderRadius: 999,
        padding: "1px 7px",
        flexShrink: 0,
      }}
    >
      {children}
    </span>
  );
}

function CheckButton({ checked, label, onClick }: { checked: boolean; label: string; onClick: () => void }) {
  return (
    <button
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onClick}
      style={{
        width: 20,
        height: 20,
        flexShrink: 0,
        display: "grid",
        placeItems: "center",
        borderRadius: 6,
        border: `1.5px solid ${checked ? "var(--accent)" : "var(--border-2)"}`,
        background: checked ? "var(--accent)" : "transparent",
        color: "var(--bg)",
        cursor: "pointer",
        padding: 0,
      }}
    >
      {checked && <Check size={13} strokeWidth={3} />}
    </button>
  );
}

function Empty({ text }: { text: string }) {
  return <p style={{ margin: "4px 4px 2px", fontSize: 12, color: "var(--text-faint)" }}>{text}</p>;
}

const linkButton: React.CSSProperties = {
  background: "none",
  border: "none",
  padding: "2px 4px",
  fontSize: 11,
  fontWeight: 600,
  color: "var(--text-faint)",
  cursor: "pointer",
  fontFamily: "inherit",
};
