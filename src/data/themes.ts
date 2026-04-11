import type { AccentColor, BaseTheme } from '../types'

// ─── Acentos ─────────────────────────────────────────────────────────
export const ACCENT_PALETTES: Record<AccentColor, {
  label:      string
  hex:        string   // para mostrar en el swatch
  accent:     string
  accentDim:  string
  accentGlow: string
  textOnAccent: string // '#000' o '#fff'
}> = {
  lime:    { label:'Lima',      hex:'#84cc16', accent:'rgba(132,204,22,0.95)',  accentDim:'rgba(132,204,22,0.35)',  accentGlow:'rgba(132,204,22,0.07)',  textOnAccent:'#000' },
  emerald: { label:'Esmeralda', hex:'#34d399', accent:'rgba(52,211,153,0.95)',  accentDim:'rgba(52,211,153,0.35)',  accentGlow:'rgba(52,211,153,0.07)',  textOnAccent:'#000' },
  teal:    { label:'Teal',      hex:'#2dd4bf', accent:'rgba(45,212,191,0.95)',  accentDim:'rgba(45,212,191,0.35)',  accentGlow:'rgba(45,212,191,0.07)',  textOnAccent:'#000' },
  cyan:    { label:'Cyan',      hex:'#22d3ee', accent:'rgba(34,211,238,0.95)',  accentDim:'rgba(34,211,238,0.35)',  accentGlow:'rgba(34,211,238,0.07)',  textOnAccent:'#000' },
  sky:     { label:'Celeste',   hex:'#38bdf8', accent:'rgba(56,189,248,0.95)',  accentDim:'rgba(56,189,248,0.35)',  accentGlow:'rgba(56,189,248,0.07)',  textOnAccent:'#000' },
  blue:    { label:'Azul',      hex:'#60a5fa', accent:'rgba(96,165,250,0.95)',  accentDim:'rgba(96,165,250,0.35)',  accentGlow:'rgba(96,165,250,0.07)',  textOnAccent:'#000' },
  indigo:  { label:'Índigo',    hex:'#818cf8', accent:'rgba(129,140,248,0.95)', accentDim:'rgba(129,140,248,0.35)', accentGlow:'rgba(129,140,248,0.07)', textOnAccent:'#000' },
  purple:  { label:'Morado',    hex:'#a78bfa', accent:'rgba(167,139,250,0.95)', accentDim:'rgba(167,139,250,0.35)', accentGlow:'rgba(167,139,250,0.07)', textOnAccent:'#000' },
  pink:    { label:'Rosa',      hex:'#e879f9', accent:'rgba(232,121,249,0.95)', accentDim:'rgba(232,121,249,0.35)', accentGlow:'rgba(232,121,249,0.07)', textOnAccent:'#000' },
  rose:    { label:'Rojo',      hex:'#fb7185', accent:'rgba(251,113,133,0.95)', accentDim:'rgba(251,113,133,0.35)', accentGlow:'rgba(251,113,133,0.07)', textOnAccent:'#000' },
  orange:  { label:'Naranja',   hex:'#fb923c', accent:'rgba(251,146,60,0.95)',  accentDim:'rgba(251,146,60,0.35)',  accentGlow:'rgba(251,146,60,0.07)',  textOnAccent:'#000' },
  amber:   { label:'Ámbar',     hex:'#fbbf24', accent:'rgba(251,191,36,0.95)',  accentDim:'rgba(251,191,36,0.35)',  accentGlow:'rgba(251,191,36,0.07)',  textOnAccent:'#000' },
}

// ─── Temas base ───────────────────────────────────────────────────────
export const BASE_THEMES: Record<BaseTheme, {
  label:      string
  preview:    string   // color para el swatch preview
  bg:         string
  surface:    string
  surface2:   string
  surface3:   string
  surface4:   string
  border:     string
  border2:    string
  text:       string
  textMuted:  string
  textFaint:  string
}> = {
  dark: {
    label:'Oscuro', preview:'#161614',
    bg:'#0f0e0d', surface:'#161614', surface2:'#1c1b19', surface3:'#232220', surface4:'#2d2c2a',
    border:'#272523', border2:'#343230',
    text:'#cdccca', textMuted:'#797876', textFaint:'#4e4d4b',
  },
  midnight: {
    label:'Medianoche', preview:'#0f0f14',
    bg:'#08080a', surface:'#0f0f14', surface2:'#14141a', surface3:'#1a1a22', surface4:'#22222c',
    border:'#1e1e28', border2:'#2a2a36',
    text:'#c8c8d4', textMuted:'#72727e', textFaint:'#48484e',
  },
  warm: {
    label:'Cálido', preview:'#1a1510',
    bg:'#110e0a', surface:'#1a1510', surface2:'#201a14', surface3:'#28211a', surface4:'#332b22',
    border:'#2e2520', border2:'#3d332c',
    text:'#d4c8bc', textMuted:'#7e7268', textFaint:'#524c46',
  },
  slate: {
    label:'Pizarra', preview:'#141618',
    bg:'#0d0f11', surface:'#141618', surface2:'#1a1d20', surface3:'#202428', surface4:'#2a2e32',
    border:'#252930', border2:'#31363d',
    text:'#c6ccd2', textMuted:'#70767c', textFaint:'#484e54',
  },
}