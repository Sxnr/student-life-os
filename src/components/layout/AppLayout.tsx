import Sidebar from './SideBar'
import type { Page } from '../../types'

interface AppLayoutProps {
  children: React.ReactNode
  currentPage: Page
  onNavigate: (page: Page) => void
  onQuickAction: (action: string) => void
}

export default function AppLayout({
  children,
  currentPage,
  onNavigate,
  onQuickAction,
}: AppLayoutProps) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'var(--sidebar-w) 1fr',
      height: '100dvh',
      overflow: 'hidden',
    }}>
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
        onQuickAction={onQuickAction}
      />
      <main style={{
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 28px',   // ← fix
        minWidth: 0,            // ← evita overflow horizontal
      }}>
        {children}
      </main>
    </div>
  )
}
