import { useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'
import { ACCENT_PALETTES, BASE_THEMES } from '../data/themes'

export function useTheme() {
  const accentColor = useAppStore(s => s.accentColor)
  const baseTheme   = useAppStore(s => s.baseTheme)

  useEffect(() => {
    const root   = document.documentElement
    const accent = ACCENT_PALETTES[accentColor]
    const base   = BASE_THEMES[baseTheme]

    // Acento
    root.style.setProperty('--accent',            accent.accent)
    root.style.setProperty('--accent-dim',         accent.accentDim)
    root.style.setProperty('--accent-glow',        accent.accentGlow)
    root.style.setProperty('--accent-text-on',     accent.textOnAccent)

    // Superficies
    root.style.setProperty('--bg',         base.bg)
    root.style.setProperty('--surface',    base.surface)
    root.style.setProperty('--surface-2',  base.surface2)
    root.style.setProperty('--surface-3',  base.surface3)
    root.style.setProperty('--surface-4',  base.surface4)
    root.style.setProperty('--border',     base.border)
    root.style.setProperty('--border-2',   base.border2)
    root.style.setProperty('--text',       base.text)
    root.style.setProperty('--text-muted', base.textMuted)
    root.style.setProperty('--text-faint', base.textFaint)
  }, [accentColor, baseTheme])
}