import { useState } from "react";
import AppLayout from "./components/layout/AppLayout";
import OverviewPage from "./pages/OverviewPage";
import TasksPage from "./pages/TasksPage";
import CalendarPage from "./pages/CalendarPage";
import QuickActionModal from "./components/ui/QuickActionModal";
import type { Page } from "./types";
import { useTheme } from "./hooks/useTheme";
import CoursesPage from "./pages/CoursesPage";
import AcademicPage from "./pages/AcademicPage";
import FlashcardsPage from "./pages/FlashcardsPage";
import RecursosPage from "./pages/RecursosPage";
import StudyGroupsPage from "./pages/StudyGroupsPage";
import RoadmapPage from "./pages/RoadmapPage";
import PortfolioPage from "./pages/PortfolioPage";
import { useAuth } from "./hooks/useAuth";
import AuthPage from "./pages/AuthPage";
import { useSync } from "./hooks/useSync";
import HabitTrackerPage  from "./pages/HabitTrackerPage";
import WorkoutPage       from "./pages/WorkoutPage";
import SuenioPage        from "./pages/SuenioPage";
import PresupuestoPage   from "./pages/PresupuestoPage";
import DiarioPage        from "./pages/DiarioPage";
import GratitudPage      from "./pages/GratitudPage";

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
        {page[currentPage]}
      </AppLayout>

      {activeAction && (
        <QuickActionModal
          action={activeAction}
          onClose={() => setActiveAction(null)}
        />
      )}
    </>
  );
}
