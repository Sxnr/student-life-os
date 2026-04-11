// src/App.tsx
import { useState } from 'react'
import AppLayout         from './components/layout/AppLayout'
import OverviewPage      from './pages/OverviewPage'
import TasksPage         from './pages/TasksPage'
import CalendarPage      from './pages/CalendarPage'
import QuickActionModal  from './components/ui/QuickActionModal'
import type { Page } from './types'
import { useTheme } from './hooks/useTheme'
import CoursesPage from './pages/CoursesPage'
import AcademicPage from './pages/AcademicPage'
import FlashcardsPage  from './pages/FlashcardsPage'
import RecursosPage    from './pages/RecursosPage'
import StudyGroupsPage from './pages/StudyGroupsPage'
import RoadmapPage   from './pages/RoadmapPage'
import PortfolioPage from './pages/PortfolioPage'

export default function App() {
  const [currentPage,   setCurrentPage]   = useState<Page>('overview')
  const [activeAction,  setActiveAction]  = useState<string | null>(null)

  function handleQuickAction(action: string) {
    setActiveAction(action)
  }
  useTheme() // Hook para aplicar el tema seleccionado en toda la app

  const page: Record<Page, React.ReactNode> = {
    overview: <OverviewPage />,
    courses:  <CoursesPage  />,
    tasks:    <TasksPage />,
    calendar: <CalendarPage />,
    academic: <AcademicPage />,
    flashcards: <FlashcardsPage />,
    recursos: <RecursosPage />,
    'study-groups': <StudyGroupsPage />,
    roadmap: <RoadmapPage />,
    portfolio: <PortfolioPage />,
    
  }

  return (
    <>
      <AppLayout
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onQuickAction={handleQuickAction}
      >
        {page[currentPage]}
      </AppLayout>

      {/* Quick Actions conectadas al sidebar */}
      {activeAction && (
        <QuickActionModal
          action={activeAction}
          onClose={() => setActiveAction(null)}
        />
      )}
    </>
  )
}