import { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BellPlus,
  Bookmark,
  CalendarPlus,
  ClipboardList,
  FilePlus,
  Layers,
  BookOpen,
  PlusCircle,
  Search,
  Timer,
  Link2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Page } from "../../types";
import { PAGES } from "../../lib/routes";
import { useAppStore } from "../../store/useAppStore";
import { normalize } from "../../lib/text";

interface Props {
  onClose: () => void;
  onNavigate: (page: Page) => void;
  onAction: (action: string) => void;
}

interface Command {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  search: string;
  run: () => void;
}

const ACTIONS: { action: string; label: string; icon: LucideIcon; keywords: string }[] = [
  { action: "new-task", label: "Nueva tarea", icon: PlusCircle, keywords: "crear agregar entrega" },
  { action: "new-event", label: "Nuevo evento", icon: CalendarPlus, keywords: "crear calendario fecha" },
  { action: "new-note", label: "Nueva nota", icon: FilePlus, keywords: "crear todo apunte" },
  { action: "new-reminder", label: "Nuevo recordatorio", icon: BellPlus, keywords: "crear aviso" },
  { action: "start-focus", label: "Iniciar focus", icon: Timer, keywords: "pomodoro concentrar" },
  { action: "save-link", label: "Guardar link", icon: Bookmark, keywords: "url recurso" },
];

const MAX_RESULTS = 8;

export default function CommandPalette({ onClose, onNavigate, onAction }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const tasks = useAppStore((s) => s.tasks);
  const courses = useAppStore((s) => s.courses);
  const decks = useAppStore((s) => s.flashDecks);
  const resources = useAppStore((s) => s.resources);

  const commands = useMemo<Command[]>(() => {
    const go = (page: Page) => () => onNavigate(page);
    return [
      ...ACTIONS.map((a) => ({
        id: `action:${a.action}`,
        label: a.label,
        hint: "Acción",
        icon: a.icon,
        search: normalize(`${a.label} ${a.keywords}`),
        run: () => onAction(a.action),
      })),
      ...(Object.entries(PAGES) as [Page, (typeof PAGES)[Page]][]).map(([page, meta]) => ({
        id: `page:${page}`,
        label: meta.label,
        hint: "Ir a",
        icon: ArrowRight,
        search: normalize(`${meta.label} ${meta.keywords ?? ""}`),
        run: go(page),
      })),
      ...tasks.map((t) => ({
        id: `task:${t.id}`,
        label: t.name,
        hint: t.subject ? `Tarea · ${t.subject}` : "Tarea",
        icon: ClipboardList,
        search: normalize(`${t.name} ${t.subject}`),
        run: go("tasks"),
      })),
      ...courses.map((c) => ({
        id: `course:${c.id}`,
        label: c.name,
        hint: `Ramo · ${c.code}`,
        icon: BookOpen,
        search: normalize(`${c.name} ${c.code}`),
        run: go("courses"),
      })),
      ...decks.map((d) => ({
        id: `deck:${d.id}`,
        label: d.name,
        hint: `Mazo · ${d.cards.length} tarjetas`,
        icon: Layers,
        search: normalize(`${d.name} ${d.subject}`),
        run: go("flashcards"),
      })),
      ...resources.map((r) => ({
        id: `res:${r.id}`,
        label: r.title,
        hint: "Recurso",
        icon: Link2,
        search: normalize(`${r.title} ${r.subject} ${r.url}`),
        run: go("recursos"),
      })),
    ];
  }, [tasks, courses, decks, resources, onNavigate, onAction]);

  const results = useMemo(() => {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    // Sin texto: acciones y páginas (los primeros del listado)
    if (!terms.length) return commands.slice(0, MAX_RESULTS);
    return commands
      .filter((c) => terms.every((t) => c.search.includes(t)))
      .slice(0, MAX_RESULTS);
  }, [commands, query]);

  const selected = Math.min(active, Math.max(results.length - 1, 0));

  function run(cmd: Command | undefined) {
    if (!cmd) return;
    onClose();
    cmd.run();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((selected + 1) % Math.max(results.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((selected - 1 + results.length) % Math.max(results.length, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[selected]);
    } else if (e.key === "Escape") {
      onClose();
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1100,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        paddingTop: "12vh",
        paddingInline: 16,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar o ejecutar un comando"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 560,
          background: "var(--surface-2)",
          border: "1px solid var(--surface-4)",
          borderRadius: 14,
          boxShadow: "0 24px 64px rgba(0,0,0,0.45)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 14px",
            borderBottom: "1px solid var(--surface-4)",
          }}
        >
          <Search size={16} style={{ color: "var(--text-faint)" }} aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Buscar tareas, ramos, secciones o acciones…"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-activedescendant={results[selected] ? `cmd-${selected}` : undefined}
            style={{
              flex: 1,
              background: "none",
              border: "none",
              outline: "none",
              color: "var(--text)",
              fontSize: 14,
              fontFamily: "inherit",
            }}
          />
          <kbd style={kbdStyle}>Esc</kbd>
        </div>

        <ul
          id="command-results"
          ref={listRef}
          role="listbox"
          style={{ listStyle: "none", margin: 0, padding: 6, maxHeight: 360, overflowY: "auto" }}
        >
          {results.length === 0 && (
            <li style={{ padding: "18px 12px", fontSize: 13, color: "var(--text-faint)" }}>
              Sin resultados para “{query}”.
            </li>
          )}
          {results.map((cmd, i) => {
            const Icon = cmd.icon;
            const isActive = i === selected;
            return (
              <li
                key={cmd.id}
                id={`cmd-${i}`}
                role="option"
                aria-selected={isActive}
                onMouseEnter={() => setActive(i)}
                onClick={() => run(cmd)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "9px 10px",
                  borderRadius: 8,
                  cursor: "pointer",
                  background: isActive ? "var(--accent-glow)" : "transparent",
                  color: isActive ? "var(--text)" : "var(--text-muted)",
                }}
              >
                <Icon
                  size={15}
                  style={{ color: isActive ? "var(--accent)" : "var(--text-faint)", flexShrink: 0 }}
                  aria-hidden
                />
                <span
                  style={{
                    flex: 1,
                    fontSize: 13,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {cmd.label}
                </span>
                <span style={{ fontSize: 11, color: "var(--text-faint)", flexShrink: 0 }}>
                  {cmd.hint}
                </span>
              </li>
            );
          })}
        </ul>

        <div
          style={{
            display: "flex",
            gap: 14,
            padding: "8px 14px",
            borderTop: "1px solid var(--surface-4)",
            fontSize: 11,
            color: "var(--text-faint)",
          }}
        >
          <span>
            <kbd style={kbdStyle}>↑</kbd> <kbd style={kbdStyle}>↓</kbd> moverse
          </span>
          <span>
            <kbd style={kbdStyle}>Enter</kbd> abrir
          </span>
        </div>
      </div>
    </div>
  );
}

const kbdStyle: React.CSSProperties = {
  fontFamily: "inherit",
  fontSize: 10,
  padding: "1px 5px",
  borderRadius: 4,
  border: "1px solid var(--surface-4)",
  color: "var(--text-faint)",
};
