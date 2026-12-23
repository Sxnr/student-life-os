import { useEffect, useState } from 'react'
import { Menu, Search } from 'lucide-react'
import Sidebar from './SideBar'
import type { Page } from '../../types'
import { PAGES } from '../../lib/routes'
import { useMediaQuery } from '../../hooks/useMediaQuery'

// Debe coincidir con el breakpoint de .app-shell en index.css
const MOBILE_QUERY = '(max-width: 820px)'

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
  // En pantallas chicas el sidebar es un menú deslizable
  const [menuOpen, setMenuOpen] = useState(false)
  const isMobile = useMediaQuery(MOBILE_QUERY)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <button
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
          style={iconButton}
        >
          <Menu size={20} aria-hidden />
        </button>
        <span style={{ flex: 1, fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>
          {PAGES[currentPage].label}
        </span>
        <button onClick={() => onQuickAction('open-palette')} aria-label="Buscar" style={iconButton}>
          <Search size={18} aria-hidden />
        </button>
      </header>

      {menuOpen && (
        <button className="app-backdrop" aria-label="Cerrar menú" onClick={() => setMenuOpen(false)} />
      )}

      <Sidebar
        open={menuOpen}
        hidden={isMobile && !menuOpen}
        currentPage={currentPage}
        onNavigate={page => { setMenuOpen(false); onNavigate(page) }}
        onQuickAction={action => { setMenuOpen(false); onQuickAction(action) }}
      />
      <main className="app-main">
        {children}
      </main>
    </div>
  )
}

const iconButton: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  width: 40, height: 40,
  background: 'none', border: 'none', borderRadius: 'var(--radius-md)',
  color: 'var(--text-muted)', cursor: 'pointer',
}
