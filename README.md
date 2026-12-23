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
| ☀️ **Hoy** | Tu día en una pantalla: clases (la actual y la siguiente), entregas próximas, hábitos por marcar, eventos, recordatorios y tarjetas por repasar |
| 🏠 **Overview** | Pomodoro con sonido y aviso, mini to-do, recordatorios, rueda de la vida |
| 📚 **Académico** | Ramos, tareas, calendario, horario, tiempo de estudio, recursos, grupos de estudio |
| 🧮 **Notas** | Promedio ponderado por ramo y del semestre, nota necesaria para aprobar (escala 1–7) y simulador "¿y si saco…?" |
| 🃏 **Flashcards** | Repetición espaciada (estilo Anki), generación con IA desde texto, links o PDF |
| 🚀 **Carrera** | Roadmap de metas con hitos (IA opcional), portafolio profesional (bio con IA opcional) |
| 🌱 **Vida personal** | Hábitos, entrenamientos, sueño, presupuesto, diario, gratitud |

**Atajos y extras**
- <kbd>Ctrl</kbd>+<kbd>K</kbd> / <kbd>⌘</kbd>+<kbd>K</kbd>: buscar tareas, ramos, mazos o recursos, ir a cualquier sección o crear algo.
- Cada sección tiene su propia URL (`#/tareas`, `#/flashcards`…) y funciona el botón Atrás.
- Recordatorios con fecha y hora: te avisan 10 minutos antes y se exportan al calendario.
- Avisos del navegador para entregas de hoy y mañana y eventos del día (con la app abierta).
- "Guardar link" lo manda a Recursos y detecta si es video, documento, herramienta…
- Funciona en el celular (menú lateral deslizable) y se puede **instalar como app** desde el navegador.
- Exportación a Google Calendar, Apple Calendar u Outlook (`.ics`): entregas, eventos y el horario semanal como clases recurrentes hasta fin de semestre.

## 💾 Datos

- Inicias sesión con email o Google (Supabase Auth).
- Cada cambio se guarda al instante en el navegador (`localStorage`) y se sincroniza con Supabase, así que tus datos están en todos tus dispositivos. Si la sincronización falla, aparece un aviso y el dato queda en local.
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
├── App.tsx              # Rutas por hash, carga diferida de páginas, Ctrl+K
├── pages/               # Una página por módulo
├── components/          # Componentes por dominio + ui/ (Modal, paleta de comandos, avisos…)
├── store/useAppStore.ts # Estado global (Zustand + persist) y mappers ↔ Supabase
├── hooks/               # useAuth, useSync, useHashRoute, useDeadlineAlerts, useTheme
├── lib/                 # Lógica pura con tests: notas, repetición espaciada, .ics, rutas, fechas…
├── data/                # Datos de ejemplo y temas
└── types/index.ts
supabase/schema.sql      # Todas las tablas + RLS (proyecto nuevo)
supabase/functions/      # Edge Function de IA (Groq)
deploy/nginx.conf        # Configuración de nginx para producción
Dockerfile, docker-compose.yml
docs/SUPABASE_SETUP.md   # Guía de configuración de Supabase
docs/DEPLOY.md           # Publicar en tu propio servidor
```

## 🛠️ Stack

React 19 · TypeScript · Vite 8 (React Compiler) · Zustand · Supabase · Recharts · Lucide · pdf.js · Vitest

## 🤖 IA (opcional)

- **Flashcards**: genera tarjetas desde texto, links o PDF usando Groq.
- **Roadmap / Portfolio**: generan hitos y bio con OpenAI usando una API key que ingresas tú en el momento (no se guarda).

## 🌐 Deploy

Es una app estática que funciona en la raíz del dominio o en una subcarpeta, sin reglas de reescritura. En tu propio servidor:

```bash
cp .env.example .env   # URL y anon key de Supabase
docker compose up -d --build   # http://<servidor>:8080
```

También puedes hacer `npm run build` y subir `dist/` a nginx, Apache, Caddy, Vercel o Netlify. Detalles, HTTPS y configuración de Supabase para tu dominio en [`docs/DEPLOY.md`](docs/DEPLOY.md).

## 📝 Licencia

MIT © [Francisco Carrera](https://github.com/Sxnr)
