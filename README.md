<div align="center">

# 🎓 Student Life OS

**Tu sistema operativo universitario personal**

Un dashboard todo-en-uno para estudiantes universitarios: ramos, tareas, horario, flashcards, roadmap, portafolio, hábitos, finanzas, diario y más — sincronizado en la nube con tu cuenta.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-auth%20%2B%20db-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

</div>

---

## ✨ Funcionalidades

| Área | Módulos |
|---|---|
| 🏠 **Overview** | Pomodoro, mini to-do, recordatorios, rueda de la vida |
| 📚 **Académico** | Ramos, tareas, calendario, horario, notas y tiempo de estudio, flashcards (con IA y PDF), recursos, grupos de estudio |
| 🚀 **Carrera** | Roadmap de metas con hitos (IA opcional), portafolio profesional (bio con IA opcional) |
| 🌱 **Vida personal** | Hábitos, entrenamientos, sueño, presupuesto, diario, gratitud |

Acciones rápidas desde el sidebar: nueva tarea, evento, nota, recordatorio, focus y guardar link.

## 💾 Datos

- Inicias sesión con email o Google (Supabase Auth).
- Cada cambio se guarda al instante en el navegador (`localStorage`) y se sincroniza con Supabase. Si la sincronización falla, aparece un aviso y el dato queda en local.
- La primera vez que inicias sesión, lo que tenías en local se sube a tu cuenta (sin los datos de ejemplo).

## 🚀 Instalación

Requisitos: Node.js 20+ y un proyecto de [Supabase](https://supabase.com/).

```bash
git clone https://github.com/Sxnr/student-life-os.git
cd student-life-os
npm install
cp .env.example .env   # completa con tus valores
npm run dev            # http://localhost:5173
```

Configura Supabase siguiendo [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md): crea las tablas con [`supabase/schema.sql`](supabase/schema.sql), activa el login y despliega la función de IA.

> ⚠️ Todas las variables `VITE_*` terminan dentro del JavaScript público. Ahí solo deben ir la URL y la anon key de Supabase.

### Comandos

```bash
npm run dev        # Servidor de desarrollo
npm run build      # Build de producción (dist/)
npm run preview    # Previsualizar el build
npm run typecheck  # TypeScript
npm run lint       # ESLint
npm test           # Tests (Vitest)
```

## 🗂️ Estructura

```
src/
├── App.tsx              # Navegación entre páginas (carga diferida)
├── pages/               # Una página por módulo
├── components/          # Componentes por dominio + ui/ (Modal, FormField, toasts…)
├── store/useAppStore.ts # Estado global (Zustand + persist) y mappers ↔ Supabase
├── hooks/               # useAuth, useSync (migración + carga), useTheme
├── lib/                 # Cliente Supabase y helper de sincronización
├── data/                # Datos de ejemplo y temas
└── types/index.ts
supabase/schema.sql      # Todas las tablas + RLS (proyecto nuevo)
supabase/functions/      # Edge Function de IA (Groq)
docs/SUPABASE_SETUP.md   # Guía de configuración
```

## 🛠️ Stack

React 19 · TypeScript · Vite 8 (React Compiler) · Zustand · Supabase · Recharts · Lucide · pdf.js · Vitest

## 🤖 IA (opcional)

- **Flashcards**: genera tarjetas desde texto, links o PDF usando Groq.
- **Roadmap / Portfolio**: generan hitos y bio con OpenAI usando una API key que ingresas tú en el momento (no se guarda).

## 🌐 Deploy

App estática: `npm run build` y sube `dist/` a Vercel, Netlify o similar. Configura las variables de entorno en la plataforma y agrega la URL del deploy en Supabase → Authentication → URL Configuration (necesario para Google OAuth).

## 🤝 Desarrollo con Claude Code

Las instrucciones para agentes están en [`CLAUDE.md`](CLAUDE.md) y las skills del proyecto en `.claude/skills/`.

## 📝 Licencia

MIT © [Francisco Carrera](https://github.com/Sxnr)
