import { lazy, Suspense, useEffect, useState } from "react";
import AppLayout from "./components/layout/AppLayout";
import OverviewPage from "./pages/OverviewPage";
import TodayPage from "./pages/TodayPage";
import QuickActionModal from "./components/ui/QuickActionModal";
import SyncErrorToast from "./components/ui/SyncErrorToast";
import CommandPalette from "./components/ui/CommandPalette";
import type { Page } from "./types";
import { useTheme } from "./hooks/useTheme";
import { useAuth } from "./hooks/useAuth";
import AuthPage from "./pages/AuthPage";
import { useSync } from "./hooks/useSync";
import { useHashRoute } from "./hooks/useHashRoute";
import { useDeadlineAlerts } from "./hooks/useDeadlineAlerts";
import { supabaseConfigured } from "./lib/supabase";

// Las páginas se cargan bajo demanda (code splitting); Hoy y Overview van en el bundle inicial.
const TasksPage = lazy(() => import("./pages/TasksPage"));
const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const CoursesPage = lazy(() => import("./pages/CoursesPage"));
const AcademicPage = lazy(() => import("./pages/AcademicPage"));
const FlashcardsPage = lazy(() => import("./pages/FlashcardsPage"));
const RecursosPage = lazy(() => import("./pages/RecursosPage"));
const StudyGroupsPage = lazy(() => import("./pages/StudyGroupsPage"));
const RoadmapPage = lazy(() => import("./pages/RoadmapPage"));
const PortfolioPage = lazy(() => import("./pages/PortfolioPage"));
const HabitTrackerPage = lazy(() => import("./pages/HabitTrackerPage"));
const WorkoutPage = lazy(() => import("./pages/WorkoutPage"));
const SuenioPage = lazy(() => import("./pages/SuenioPage"));
const PresupuestoPage = lazy(() => import("./pages/PresupuestoPage"));
const DiarioPage = lazy(() => import("./pages/DiarioPage"));
const GratitudPage = lazy(() => import("./pages/GratitudPage"));

export default function App() {
  const [currentPage, setCurrentPage] = useHashRoute();
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Ctrl+K / ⌘K abre la paleta de comandos
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const { user, loading } = useAuth();

  useSync();
  useDeadlineAlerts();

  useTheme();

  const page: Record<Page, React.ReactNode> = {
    hoy: <TodayPage onNavigate={setCurrentPage} />,
    overview: <OverviewPage />,
    courses: <CoursesPage />,
    tasks: <TasksPage />,
    calendar: <CalendarPage />,
    academic: <AcademicPage />,
    flashcards: <FlashcardsPage />,
    recursos: <RecursosPage />,
    "study-groups": <StudyGroupsPage />,
    roadmap: <RoadmapPage />,
    portfolio: <PortfolioPage />,
    "habit-tracker": <HabitTrackerPage />,
    workout: <WorkoutPage />,
    suenio: <SuenioPage />,
    presupuesto: <PresupuestoPage />,
    diario: <DiarioPage />,
    gratitud: <GratitudPage />,
  };

  function handleQuickAction(action: string) {
    if (action === "open-palette") setPaletteOpen(true);
    else setActiveAction(action);
  }

  if (!supabaseConfigured) return <MissingConfig />;

  if (loading)
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg)",
        }}
      >
        <div style={{ fontSize: 13, color: "var(--text-faint)" }}>
          Cargando...
        </div>
      </div>
    );

  if (!user) return <AuthPage />;

  return (
    <>
      <AppLayout
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onQuickAction={handleQuickAction}
      >
        <Suspense fallback={<PageFallback />}>{page[currentPage]}</Suspense>
      </AppLayout>

      <SyncErrorToast />

      {paletteOpen && (
        <CommandPalette
          onClose={() => setPaletteOpen(false)}
          onNavigate={setCurrentPage}
          onAction={handleQuickAction}
        />
      )}

      {activeAction && (
        <QuickActionModal
          action={activeAction}
          onClose={() => setActiveAction(null)}
        />
      )}
    </>
  );
}


function PageFallback() {
  return (
    <div style={{ padding: 32, fontSize: 13, color: "var(--text-faint)" }}>
      Cargando…
    </div>
  );
}

/** Se muestra si el build se hizo sin las variables de Supabase. */
function MissingConfig() {
  return (
    <div style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 24, background: "var(--bg)" }}>
      <div style={{ maxWidth: 460, display: "flex", flexDirection: "column", gap: 12, color: "var(--text-muted)", fontSize: 13, lineHeight: 1.6 }}>
        <h1 style={{ fontSize: 18, color: "var(--text)" }}>Falta configurar Supabase</h1>
        <p>
          Este build se generó sin <code>VITE_SUPABASE_URL</code> ni <code>VITE_SUPABASE_ANON_KEY</code>. Crea el archivo{" "}
          <code>.env</code> (ver <code>.env.example</code>) y vuelve a ejecutar <code>npm run build</code>.
        </p>
        <p style={{ color: "var(--text-faint)" }}>Guía completa: docs/SUPABASE_SETUP.md</p>
      </div>
    </div>
  );
}
