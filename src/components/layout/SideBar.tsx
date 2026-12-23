import { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  CalendarDays,
  PlusCircle,
  CalendarPlus,
  FilePlus,
  Timer,
  Bookmark,
  FileText,
  BarChart2,
  Layers,
  Link2,
  Users,
  Heart,
  Dumbbell,
  Moon,
  DollarSign,
  PenLine,
  Star,
  Map,
  Briefcase,
  Palette,
  GraduationCap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import ThemeSelector from "../ui/ThemeSelector";
import { Settings2, Plus, Trash2, BellPlus, Search, Sun } from "lucide-react";
import GoalModal from "../goals/GoalModal";
import type { GoalItem } from "../../types";
import type { Page } from "../../types";
import { useAuth } from "../../hooks/useAuth";
import { LogOut } from "lucide-react";

// ─── Tipos ──────────────────────────────────────────────────────────
interface SidebarProps {
  /** Solo en móvil: el menú deslizable está abierto. */
  open?: boolean;
  /** Fuera de pantalla (móvil, menú cerrado): no debe recibir foco. */
  hidden?: boolean;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onQuickAction: (action: string) => void;
}

interface NavItem {
  page: Page;
  icon: LucideIcon;
  label: string;
  badge?: number;
}

// ─── Datos estáticos ─────────────────────────────────────────────────
const BASE_NAV = [
  { page: "hoy" as Page, icon: Sun, label: "Hoy" },
  { page: "overview" as Page, icon: LayoutDashboard, label: "Overview" },
  { page: "courses" as Page, icon: BookOpen, label: "Courses" },
  { page: "tasks" as Page, icon: ClipboardList, label: "Tareas" },
  { page: "calendar" as Page, icon: CalendarDays, label: "Calendario" },
  { page: "academic" as Page, icon: GraduationCap, label: "Academic Life" },
];

const ACADEMIC_LINKS: { icon: LucideIcon; label: string; page: Page }[] = [
  { icon: FileText, label: "Time Tracker", page: "academic" },
  { icon: BarChart2, label: "Grade Tracker", page: "academic" },
  { icon: Layers, label: "Flashcards", page: "flashcards" },
  { icon: Link2, label: "Recursos", page: "recursos" },
  { icon: Users, label: "Study Groups", page: "study-groups" },
];

const PERSONAL_LINKS: { icon: LucideIcon; label: string; page: Page }[] = [
  { icon: Heart, label: "Habit Tracker", page: "habit-tracker" },
  { icon: Dumbbell, label: "Workout", page: "workout" },
  { icon: Moon, label: "Sueño", page: "suenio" },
  { icon: DollarSign, label: "Presupuesto", page: "presupuesto" },
  { icon: PenLine, label: "Diario", page: "diario" },
  { icon: Star, label: "Gratitud", page: "gratitud" },
];

const FUTURE_LINKS: { icon: LucideIcon; label: string; page: Page }[] = [
  { icon: Map, label: "Roadmap", page: "roadmap" },
  { icon: Briefcase, label: "Portfolio", page: "portfolio" },
];

const QUICK_ACTIONS = [
  { icon: PlusCircle, label: "Nueva Tarea", action: "new-task" },
  { icon: CalendarPlus, label: "Nuevo Evento", action: "new-event" },
  { icon: FilePlus, label: "Nueva Nota", action: "new-note" },
  { icon: BellPlus, label: "Nuevo Recordatorio", action: "new-reminder" },
  { icon: Timer, label: "Iniciar Focus", action: "start-focus" },
  { icon: Bookmark, label: "Guardar Link", action: "save-link" },
];

// ─── Subcomponentes ──────────────────────────────────────────────────
function SectionLabel({ children }: { children: string }) {
  return (
    <div
      style={{
        padding: "0 16px 6px",
        fontSize: "10px",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.09em",
        color: "var(--text-faint)",
      }}
    >
      {children}
    </div>
  );
}

function Divider() {
  return (
    <div style={{ height: 1, background: "var(--border)", margin: "6px 0" }} />
  );
}

function NavLink({
  item,
  active,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 9,
        padding: "7px 16px",
        width: "100%",
        textAlign: "left",
        fontSize: 12,
        fontWeight: active ? 600 : 400,
        color: active ? "var(--accent)" : "var(--text-muted)",
        background: active ? "var(--accent-glow)" : "transparent",
        borderLeft: active
          ? "2px solid var(--accent)"
          : "2px solid transparent",
        transition: "all 120ms",
        cursor: "pointer",
        borderTop: "none",
        borderRight: "none",
        borderBottom: "none",
        fontFamily: "inherit",
      }}
      onMouseEnter={(e) => {
        if (!active) {
          (e.currentTarget as HTMLElement).style.background =
            "var(--surface-3)";
          (e.currentTarget as HTMLElement).style.color = "var(--text)";
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          (e.currentTarget as HTMLElement).style.background = "transparent";
          (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
        }
      }}
    >
      <Icon size={14} strokeWidth={2} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1 }}>{item.label}</span>
      {item.badge !== undefined && (
        <span
          style={{
            fontSize: 9,
            fontWeight: 700,
            background: active ? "var(--accent)" : "var(--surface-4)",
            color: active ? "#000" : "var(--text-faint)",
            padding: "1px 5px",
            borderRadius: 9999,
          }}
        >
          {item.badge}
        </span>
      )}
    </button>
  );
}

function StaticLink({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 9,
        padding: "6px 16px",
        width: "100%",
        textAlign: "left",
        fontSize: 12,
        color: "var(--text-muted)",
        background: "transparent",
        border: "none",
        transition: "all 120ms",
        cursor: "pointer",
        fontFamily: "inherit",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = "var(--surface-3)";
        (e.currentTarget as HTMLElement).style.color = "var(--text)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = "transparent";
        (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
      }}
    >
      <Icon size={13} strokeWidth={2} style={{ flexShrink: 0 }} />
      <span>{label}</span>
    </button>
  );
}

function GoalBar() {
  const goals = useAppStore((s) => s.goals);
  const deleteGoal = useAppStore((s) => s.deleteGoal);
  const [editGoal, setEditGoal] = useState<GoalItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  return (
    <>
      <div style={{ padding: "4px 0" }}>
        {goals.length === 0 && (
          <div
            style={{
              padding: "8px 16px",
              fontSize: 11,
              color: "var(--text-faint)",
              fontStyle: "italic",
            }}
          >
            Sin metas configuradas
          </div>
        )}

        {goals.map((goal) => {
          const pct = Math.min(
            Math.round((goal.progress / (goal.target ?? 100)) * 100),
            100,
          );
          return (
            <div
              key={goal.id}
              style={{ padding: "5px 16px", position: "relative" }}
              onMouseEnter={(e) => {
                const btns =
                  e.currentTarget.querySelectorAll<HTMLElement>(".goal-action");
                btns.forEach((b) => (b.style.opacity = "1"));
              }}
              onMouseLeave={(e) => {
                const btns =
                  e.currentTarget.querySelectorAll<HTMLElement>(".goal-action");
                btns.forEach((b) => (b.style.opacity = "0"));
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: 11,
                  color: "var(--text-muted)",
                  marginBottom: 4,
                }}
              >
                <span
                  style={{
                    flex: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {goal.label}
                </span>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{ fontVariantNumeric: "tabular-nums", fontSize: 10 }}
                  >
                    {goal.progress}
                    {goal.unit ?? "%"}
                  </span>
                  {/* Botones de acción */}
                  <button
                    className="goal-action"
                    onClick={() => setEditGoal(goal)}
                    style={{
                      opacity: 0,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: "1px 3px",
                      color: "var(--text-faint)",
                      transition: "opacity 120ms, color 120ms",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "var(--accent)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--text-faint)")
                    }
                    title="Editar meta"
                  >
                    <Settings2 size={10} />
                  </button>
                  <button
                    className="goal-action"
                    onClick={() => deleteGoal(goal.id)}
                    style={{
                      opacity: 0,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: "1px 3px",
                      color: "var(--text-faint)",
                      transition: "opacity 120ms, color 120ms",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "var(--red)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--text-faint)")
                    }
                    title="Eliminar meta"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              </div>
              <div
                style={{
                  height: 3,
                  background: "var(--surface-4)",
                  borderRadius: 9999,
                }}
              >
                <div
                  style={{
                    height: "100%",
                    borderRadius: 9999,
                    width: `${pct}%`,
                    background: goal.color,
                    transition: "width 0.6s ease",
                  }}
                />
              </div>
            </div>
          );
        })}

        {/* Botón agregar meta */}
        <button
          onClick={() => setShowAdd(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            margin: "6px 16px 0",
            fontSize: 10,
            fontWeight: 600,
            color: "var(--text-faint)",
            background: "none",
            border: "1px dashed var(--border-2)",
            borderRadius: "var(--radius-sm)",
            padding: "5px 8px",
            cursor: "pointer",
            width: "calc(100% - 32px)",
            fontFamily: "inherit",
            transition: "all 120ms",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = "var(--accent)";
            (e.currentTarget as HTMLElement).style.borderColor =
              "var(--accent-dim)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = "var(--text-faint)";
            (e.currentTarget as HTMLElement).style.borderColor =
              "var(--border-2)";
          }}
        >
          <Plus size={10} /> Agregar meta
        </button>
      </div>

      {/* Modales */}
      {showAdd && <GoalModal onClose={() => setShowAdd(false)} />}
      {editGoal && (
        <GoalModal goal={editGoal} onClose={() => setEditGoal(null)} />
      )}
    </>
  );
}

function Logo() {
  return (
    <div
      style={{
        padding: "14px 16px 12px",
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        gap: 9,
      }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect
          x="3"
          y="3"
          width="7"
          height="7"
          rx="1.5"
          fill="var(--accent)"
          opacity="0.9"
        />
        <rect
          x="14"
          y="3"
          width="7"
          height="7"
          rx="1.5"
          fill="var(--accent)"
          opacity="0.55"
        />
        <rect
          x="3"
          y="14"
          width="7"
          height="7"
          rx="1.5"
          fill="var(--accent)"
          opacity="0.55"
        />
        <rect
          x="14"
          y="14"
          width="7"
          height="7"
          rx="1.5"
          fill="var(--accent)"
          opacity="0.25"
        />
      </svg>
      <span
        style={{
          fontSize: 14,
          fontWeight: 700,
          color: "var(--text)",
          letterSpacing: "-0.3px",
        }}
      >
        Student <span style={{ color: "var(--accent)" }}>Life</span> OS
      </span>
    </div>
  );
}

function CreatorCard() {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = "FJ";
  const photoUrl =
    "https://cdn.discordapp.com/attachments/1485347593822408827/1492315977692741732/e23a88fc-7513-4573-87a1-794e5b2ba75b.jpg?ex=69dae30e&is=69d9918e&hm=f8200de24cf0b432af2a57f840fc24e678b427343bd9d40bbd8910ab329b0fe3&";

  return (
    <div
      style={{
        margin: "0 10px 0",
        padding: "10px 12px",
        background: "var(--surface-3)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      {/* Avatar */}
      {!imgFailed ? (
        <img
          src={photoUrl}
          alt="Francisco"
          width={32}
          height={32}
          onError={() => setImgFailed(true)}
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            objectFit: "cover",
            flexShrink: 0,
            border: "1px solid var(--border)",
          }}
        />
      ) : (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            flexShrink: 0,
            background: "var(--accent-glow)",
            border: "1px solid var(--accent-dim)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 800,
            color: "var(--accent)",
          }}
        >
          {initials}
        </div>
      )}

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: "var(--text)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          Francisco Carrera
        </div>
        <div style={{ fontSize: 9, color: "var(--text-faint)", marginTop: 1 }}>
          Creador de Student Life OS
        </div>
      </div>

      {/* GitHub link */}
      <a
        href="https://github.com/Sxnr"
        target="_blank"
        rel="noopener noreferrer"
        title="GitHub"
        style={{
          display: "flex",
          alignItems: "center",
          color: "var(--text-faint)",
          transition: "color 120ms",
          flexShrink: 0,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
        onMouseLeave={(e) =>
          (e.currentTarget.style.color = "var(--text-faint)")
        }
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
      </a>
    </div>
  );
}

// ─── Sidebar Principal ───────────────────────────────────────────────
export default function Sidebar({
  open = false,
  hidden = false,
  currentPage,
  onNavigate,
  onQuickAction,
}: SidebarProps) {
  const [showTheme, setShowTheme] = useState(false);
  const { signOut } = useAuth();

  const courseCount = useAppStore((s) => s.courses.length);
  const taskCount = useAppStore(
    (s) => s.tasks.filter((t) => t.status !== "done").length,
  );

  const NAV_ITEMS: NavItem[] = [
    { ...BASE_NAV[0] },
    { ...BASE_NAV[1] },
    { ...BASE_NAV[2], badge: courseCount },
    { ...BASE_NAV[3], badge: taskCount },
    { ...BASE_NAV[4] },
    { ...BASE_NAV[5] },
  ];

  return (
    <aside
      className="app-sidebar"
      data-open={open}
      inert={hidden}
      aria-label="Navegación principal"
      style={{
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
        overscrollBehavior: "contain",
      }}
    >
      <Logo />

      <button
        onClick={() => onQuickAction("open-palette")}
        aria-label="Buscar (Ctrl+K)"
        style={{
          margin: "12px 12px 0",
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "7px 10px",
          borderRadius: 8,
          border: "1px solid var(--border)",
          background: "var(--surface-2)",
          color: "var(--text-faint)",
          fontSize: 12,
          fontFamily: "inherit",
          cursor: "pointer",
        }}
      >
        <Search size={13} aria-hidden />
        <span style={{ flex: 1, textAlign: "left" }}>Buscar…</span>
        <kbd
          style={{
            fontFamily: "inherit",
            fontSize: 10,
            padding: "1px 5px",
            borderRadius: 4,
            border: "1px solid var(--border)",
          }}
        >
          Ctrl K
        </kbd>
      </button>

      {/* Navegación */}
      <div style={{ paddingTop: 12 }}>
        <SectionLabel>Dashboard</SectionLabel>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.page}
            item={item}
            active={currentPage === item.page}
            onClick={() => onNavigate(item.page)}
          />
        ))}
      </div>

      <Divider />

      {/* Quick Actions */}
      <div style={{ padding: "10px 0 4px" }}>
        <SectionLabel>Quick Action</SectionLabel>
        {QUICK_ACTIONS.map((qa) => (
          <StaticLink
            key={qa.action}
            icon={qa.icon}
            label={qa.label}
            onClick={() => onQuickAction(qa.action)}
          />
        ))}
      </div>

      <Divider />

      {/* Goals */}
      <div style={{ paddingTop: 10 }}>
        <SectionLabel>Goal Tracker</SectionLabel>
        <GoalBar />
      </div>

      <Divider />

      {/* Academic Life */}
      <div style={{ paddingTop: 10 }}>
        <SectionLabel>Academic Life</SectionLabel>
        {ACADEMIC_LINKS.map((l) => (
          <StaticLink
            key={l.label}
            icon={l.icon}
            label={l.label}
            onClick={() => onNavigate(l.page)} // ← Agrega esto
          />
        ))}
      </div>

      <Divider />

      {/* Personal Life */}
      <div style={{ paddingTop: 10 }}>
        <SectionLabel>Personal Life</SectionLabel>
        {PERSONAL_LINKS.map((l) => (
          <StaticLink
            key={l.label}
            icon={l.icon}
            label={l.label}
            onClick={() => onNavigate(l.page)}
          />
        ))}
      </div>

      <Divider />

      {/* Future Plan */}
      <div style={{ paddingTop: 10, paddingBottom: 4 }}>
        <SectionLabel>Future Plan</SectionLabel>
        {FUTURE_LINKS.map((l) => (
          <StaticLink
            key={l.label}
            icon={l.icon}
            label={l.label}
            onClick={() => onNavigate(l.page)} // ← esto es lo que falta
          />
        ))}
      </div>

      {/* ── Logout ── */}
      <div style={{ padding: "0 10px 6px" }}>
        <button
          onClick={signOut}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            width: "100%",
            padding: "8px 10px",
            fontSize: 12,
            fontWeight: 600,
            color: "var(--text-faint)",
            background: "none",
            border: "1px solid transparent",
            borderRadius: "var(--radius-md)",
            cursor: "pointer",
            transition: "all 120ms",
            fontFamily: "inherit",
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.color = "var(--red)";
            el.style.borderColor = "rgba(248,113,113,0.3)";
            el.style.background = "rgba(248,113,113,0.08)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.color = "var(--text-faint)";
            el.style.borderColor = "transparent";
            el.style.background = "none";
          }}
        >
          <LogOut size={14} />
          Cerrar sesión
        </button>
      </div>

      {/* ── Botón de tema (fijo al fondo) ── */}
      <div
        style={{
          marginTop: "auto",
          padding: "10px 10px 14px",
          borderTop: "1px solid var(--border)",
        }}
      >
        <button
          onClick={() => setShowTheme(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            width: "100%",
            padding: "8px 10px",
            fontSize: 12,
            fontWeight: 600,
            color: "var(--text-muted)",
            background: "none",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            cursor: "pointer",
            transition: "all 120ms",
            fontFamily: "inherit",
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.color = "var(--accent)";
            el.style.borderColor = "var(--accent-dim)";
            el.style.background = "var(--accent-glow)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.color = "var(--text-muted)";
            el.style.borderColor = "var(--border)";
            el.style.background = "none";
          }}
        >
          <Palette size={14} />
          Personalizar tema
          <div
            style={{
              marginLeft: "auto",
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "var(--accent)",
              boxShadow: "0 0 6px var(--accent)",
            }}
          />
        </button>
      </div>

      {/* ── Creador ── */}
      <div style={{ marginTop: "auto", padding: "10px 0 8px" }}>
        <SectionLabel>Creado por</SectionLabel>
        <CreatorCard />
      </div>

      {showTheme && <ThemeSelector onClose={() => setShowTheme(false)} />}
    </aside>
  );
}
