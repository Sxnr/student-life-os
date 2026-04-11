import { useState } from 'react'
import Modal from './Modal'
import { useAppStore } from '../../store/useAppStore'
import { ACCENT_PALETTES, BASE_THEMES } from '../../data/themes'
import type { AccentColor, BaseTheme } from '../../types'

interface Props { onClose: () => void }

export default function ThemeSelector({ onClose }: Props) {
  const accentColor    = useAppStore(s => s.accentColor)
  const baseTheme      = useAppStore(s => s.baseTheme)
  const setAccentColor = useAppStore(s => s.setAccentColor)
  const setBaseTheme   = useAppStore(s => s.setBaseTheme)

  return (
    <Modal title="Personalizar Apariencia" onClose={onClose} width={480}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* ── Color de acento ── */}
        <div>
          <div style={{
            fontSize: 12, fontWeight: 700, color: 'var(--text-muted)',
            textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12,
          }}>
            Color de Acento
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8,
          }}>
            {(Object.keys(ACCENT_PALETTES) as AccentColor[]).map(key => {
              const val      = ACCENT_PALETTES[key]
              const isActive = accentColor === key
              return (
                <button
                  key={key}
                  onClick={() => setAccentColor(key)}
                  title={val.label}
                  style={{
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', gap: 6,
                    padding: '10px 6px',
                    borderRadius: 'var(--radius-md)',
                    border: isActive ? `2px solid ${val.hex}` : '2px solid transparent',
                    background: isActive ? `${val.hex}14` : 'var(--surface-3)',
                    cursor: 'pointer', transition: 'all 140ms',
                  }}
                  onMouseEnter={e => {
                    if (!isActive)
                      (e.currentTarget as HTMLElement).style.background = 'var(--surface-4)'
                  }}
                  onMouseLeave={e => {
                    if (!isActive)
                      (e.currentTarget as HTMLElement).style.background = 'var(--surface-3)'
                  }}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: val.hex,
                    boxShadow: isActive ? `0 0 12px ${val.hex}88` : 'none',
                    transition: 'box-shadow 140ms',
                    position: 'relative',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {isActive && (
                      <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
                        <path d="M1 5L4.5 8.5L11 1.5" stroke="#000" strokeWidth="2"
                          strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  <span style={{
                    fontSize: 9, fontWeight: isActive ? 700 : 500,
                    color: isActive ? val.hex : 'var(--text-faint)',
                    textAlign: 'center',
                  }}>
                    {val.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* ── Tema base ── */}
        <div>
          <div style={{
            fontSize: 12, fontWeight: 700, color: 'var(--text-muted)',
            textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12,
          }}>
            Tema Base
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8,
          }}>
            {(Object.keys(BASE_THEMES) as BaseTheme[]).map(key => {
              const val      = BASE_THEMES[key]
              const isActive = baseTheme === key
              return (
                <button
                  key={key}
                  onClick={() => setBaseTheme(key)}
                  style={{
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', gap: 8,
                    padding: 10,
                    borderRadius: 'var(--radius-md)',
                    border: isActive
                      ? '2px solid var(--accent-dim)'
                      : '2px solid var(--border-2)',
                    background: isActive ? 'var(--accent-glow)' : 'var(--surface-3)',
                    cursor: 'pointer', transition: 'all 140ms',
                  }}
                >
                  {/* Mini preview */}
                  <div style={{
                    width: '100%', height: 40, borderRadius: 6,
                    background: val.preview,
                    border: '1px solid rgba(255,255,255,0.06)',
                    position: 'relative', overflow: 'hidden',
                  }}>
                    <div style={{
                      position: 'absolute', left: 0, top: 0, bottom: 0,
                      width: '30%', background: 'rgba(0,0,0,0.3)',
                      borderRight: '1px solid rgba(255,255,255,0.05)',
                    }} />
                    <div style={{
                      position: 'absolute', right: 4, top: 6,
                      width: '60%', height: 3,
                      background: 'rgba(255,255,255,0.1)', borderRadius: 9999,
                    }} />
                    <div style={{
                      position: 'absolute', right: 4, top: 12,
                      width: '45%', height: 3,
                      background: 'rgba(255,255,255,0.06)', borderRadius: 9999,
                    }} />
                    {isActive && (
                      <div style={{
                        position: 'absolute', top: 3, right: 3,
                        width: 10, height: 10, borderRadius: '50%',
                        background: 'var(--accent)',
                      }} />
                    )}
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: isActive ? 700 : 500,
                    color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                  }}>
                    {val.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Preview activo */}
        <div style={{
          padding: '12px 14px',
          background: 'var(--surface-3)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-2)',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <div style={{
            width: 10, height: 10, borderRadius: '50%',
            background: 'var(--accent)', boxShadow: '0 0 8px var(--accent)',
          }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Acento:{' '}
            <strong style={{ color: 'var(--accent)' }}>
              {ACCENT_PALETTES[accentColor].label}
            </strong>
            {' '}· Tema:{' '}
            <strong style={{ color: 'var(--text)' }}>
              {BASE_THEMES[baseTheme].label}
            </strong>
          </span>
        </div>
      </div>
    </Modal>
  )
}