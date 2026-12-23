import { lazy, Suspense, useState } from "react";
import AppLayout from "./components/layout/AppLayout";
import OverviewPage from "./pages/OverviewPage";
import QuickActionModal from "./components/ui/QuickActionModal";
import SyncErrorToast from "./components/ui/SyncErrorToast";
import type { Page } from "./types";
import { useTheme } from "./hooks/useTheme";
import { useAuth } from "./hooks/useAuth";
import AuthPage from "./pages/AuthPage";
import { useSync } from "./hooks/useSync";

// Las páginas se cargan bajo demanda (code splitting); Overview va en el bundle inicial.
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
  const [currentPage, setCurrentPage] = useState<Page>("overview");
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const { user, loading } = useAuth();

  useSync();

  useTheme();

  const page: Record<Page, React.ReactNode> = {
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
    setActiveAction(action);
  }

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
