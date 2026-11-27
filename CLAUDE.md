# Student Life OS — Instrucciones para Claude

Dashboard personal para estudiantes universitarios (ramos, tareas, horario, flashcards, roadmap, portfolio, hábitos, finanzas, diario…). SPA en React sin router, con estado en Zustand persistido en `localStorage` y sincronizado con Supabase cuando hay sesión.

Idioma: la UI, los comentarios y los mensajes al usuario van en **español**. Los identificadores de código van en inglés (`addTask`, `sleepEntries`), salvo los nombres de página ya existentes (`suenio`, `presupuesto`, `diario`, `gratitud`, `recursos`).

## Comandos

```bash
npm install
npm run dev        # Vite en http://localhost:5173
npm run build      # vite build (NO corre tsc)
npm run typecheck  # tsc -b
npm run lint       # ESLint
npm test           # Vitest (jsdom), tests en src/**/__tests__/*.test.ts(x)
```

Antes de dar por terminado un cambio: `npm run typecheck`, `npm run lint` y `npm test` en verde, y `npm run build` pasa. Los tres estaban en verde al momento de escribir esto: no los dejes en rojo.

Tests: Vitest con `supabase` mockeado (ver `src/store/__tests__/useAppStore.sync.test.ts` para el patrón de builder perezoso). Para componentes, agregar `@testing-library/react` si hace falta.

## Stack

React 19 + TypeScript 6 + Vite 8 (con React Compiler vía Babel) · Zustand 5 (`persist`) · Supabase (auth email/Google + Postgres) · Recharts · lucide-react · nanoid · pdfjs-dist. Tailwind 4 está instalado pero casi no se usa. Las páginas (salvo Overview y Auth) se cargan con `React.lazy`; `pdfjs-dist` se importa dinámicamente al subir un PDF.

## Arquitectura

```
src/
  App.tsx              # Navegación: useState<Page> + mapa Record<Page, ReactNode> (no hay router)
  main.tsx
  types/index.ts       # Todos los tipos de dominio + el union `Page`
  store/useAppStore.ts # ÚNICO store global: estado, acciones, mappers fromDB/toDB, initFromDB
  hooks/
    useAuth.ts         # Sesión Supabase (con timeout de 5 s de respaldo)
    useSync.ts         # Al loguear: migra datos locales → Supabase (solo si el usuario no tiene tasks) y llama initFromDB
    useTheme.ts        # Aplica tema/acento como variables CSS
  lib/supabase.ts      # Cliente Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)
  lib/sync.ts          # syncDB(label, query): ejecuta la escritura y reporta errores; onSyncError para la UI
  components/ui/SyncErrorToast.tsx  # Aviso cuando falla una sincronización
supabase/schema.sql    # Esquema COMPLETO (tablas + RLS + índices); fuente de verdad de la base
supabase/functions/ai-flashcards/  # Edge Function (Deno) que llama a Groq con el secreto GROQ_API_KEY
docs/SUPABASE_SETUP.md # Guía para configurar un proyecto Supabase desde cero
  data/                # Datos por defecto/demo y temas
  pages/*Page.tsx      # Una página por módulo
  components/<módulo>/ # Componentes por dominio; components/ui = Modal, FormField, etc.
```

### Flujo de datos (importante)

1. Las acciones del store actualizan primero el estado local (`set(...)`) — UI optimista.
2. Si hay `userId`, replican el cambio en Supabase con `syncDB("tabla.op", query)` usando `toDB.*` (camelCase → snake_case). Updates y deletes filtran por `id` **y** `user_id`.
3. `initFromDB()` carga todas las tablas filtradas por `user_id` y **reemplaza** el estado local por tabla, solo si la tabla devuelve filas.
4. Tablas en Supabase: `courses, tasks, reminders, timetable_slots, flash_decks, flash_cards, roadmap_goals, milestones, portfolio_profile, skills, portfolio_projects, education, study_groups, habits, workout_sessions, sleep_entries, transactions, diary_entries, gratitude_entries`. Todas tienen `user_id`; la seguridad depende de **RLS** en Supabase. Si cambias columnas, actualiza `supabase/schema.sql` (idempotente, se valida con PGlite) y los mappers.
5. Algunos datos son solo locales (todos, goals, time entries, grades, rueda de la vida, eventos del calendario…).

**Las queries de supabase-js son perezosas**: `supabase.from('x').insert(...)` no envía nada hasta que se hace `await` o `.then()`. Toda escritura desde el store va envuelta en `syncDB(...)`; nunca dejes un `supabase.from(...)` suelto. Hay tests que lo verifican.

`initFromDB` reemplaza cada tabla con lo de la base. Si un campo vive solo en local (p. ej. `studyGroups[].sessions`), hay que preservarlo explícitamente al mezclar.

### Agregar un módulo nuevo

Usar la skill `nuevo-modulo` (`.claude/skills/nuevo-modulo/SKILL.md`): tipos → store (estado, acciones, mappers, `initFromDB`, migración en `useSync`) → tabla con RLS → página → `Page` + `App.tsx` + `SideBar.tsx`.

## Convenciones

- **Estilos**: el proyecto usa casi solo `style={{…}}` inline con variables CSS de `src/index.css` (`--bg`, `--surface`, `--text`, `--text-muted`, `--text-faint`, `--accent`, `--accent-dim`, `--accent-glow`…). Seguir ese patrón y no meter colores hardcodeados, para que los temas (`data/themes.ts`, `useTheme`) sigan funcionando.
- **Estado**: leer del store con selectores (`useAppStore(s => s.tasks)`), no con `useAppStore()` completo. Actualizaciones inmutables (spread/map/filter).
- **IDs**: `nanoid()` se genera en el cliente y se usa también como PK en Supabase.
- **Tipos**: no agregar `any`. Las filas crudas de Supabase usan el alias `DBRow` solo dentro de los mappers. En `catch`, usar `e: unknown` + `e instanceof Error`.
- **Imports de tipos**: `import type { … }` (el tsconfig usa `verbatimModuleSyntax`).
- **Archivos**: páginas `XxxPage.tsx`, componentes en PascalCase, hooks `useXxx.ts`.
- Archivos muy grandes (`FlashcardsPage.tsx`, `PortfolioPage.tsx` ~1.7k líneas, `useAppStore.ts` ~1.2k): si los tocas, extrae subcomponentes a `components/<módulo>/` en vez de seguir creciéndolos.

## Seguridad

- `.env` **no se commitea** (ver `.env.example`). Toda variable `VITE_*` queda **incrustada en el bundle público**: ahí solo van valores públicos (URL de Supabase y anon key, siempre que RLS esté activo).
- La IA de flashcards pasa por la Edge Function `ai-flashcards` (`src/lib/ai.ts`); la key de Groq es un secreto de Supabase. No agregues API keys privadas con prefijo `VITE_`.
- Portfolio y Roadmap piden la API key de OpenAI al usuario en la UI. No la guardes en el store persistido ni en Supabase.
- Cada query va filtrada por `user_id` y el código asume que RLS está activo en todas las tablas. Si creas una tabla nueva, crea también su política RLS.
- Para cambios de auth, inputs o secretos, usar la skill `security-review`.

## Deuda conocida (prioridad)

1. No hay tipos generados del esquema (`supabase gen types typescript`); `DBRow` es un `Record<string, any>`.
2. `useAuth` y `useSync` se suscriben cada uno a `onAuthStateChange`; unificar en un solo proveedor de sesión.
3. Muchos datos son solo locales (todos, goals, eventos, notas, tiempo, recursos, sesiones de estudio): no se ven en otro dispositivo.
4. "Guardar link" (acción rápida) guarda en el mini to-do en vez de en Recursos.
5. `FlashcardsPage.tsx` y `PortfolioPage.tsx` (~1.7k líneas) piden ser divididos.
6. `src/data/tasks.ts` y `src/data/courses.ts` no se importan en ningún lado.

## Skills del proyecto (`.claude/skills/`)

| Skill | Cuándo usarla |
|---|---|
| `nuevo-modulo` | Agregar una sección/página nueva con persistencia y sync |
| `frontend-patterns` | Componentes, hooks, rendimiento, accesibilidad en React |
| `coding-standards` | Revisar calidad, nombres, inmutabilidad, tipos |
| `security-review` | Auth, secretos, inputs de usuario, RLS de Supabase |
| `tdd-workflow` | Bugs y features con tests primero |
| `react-patterns` | Hooks, Suspense, error boundaries en React 19 |
| `react-testing` | Tests de componentes con Vitest + Testing Library |
| `typescript-patterns` | Tipos estrictos, narrowing, eliminar `any` |
| `vite-patterns` | `vite.config.ts`, variables de entorno, chunks |
| `postgres-patterns` | Esquema, índices y políticas RLS en Supabase |
| `frontend-a11y` | Modales, formularios, teclado y lectores de pantalla |
| `make-interfaces-feel-better` | Pulido visual: espaciado, estados hover/focus, motion |
| `error-handling` | Errores tipados, reintentos y mensajes al usuario |

Todas salvo `nuevo-modulo` vienen de [ECC](https://github.com/affaan-m/ECC) (licencia MIT, ver `.claude/skills/ECC-LICENSE`). Traen ejemplos de Next.js, Jest, Redis o Solana que no aplican aquí; lo que diga este archivo tiene prioridad sobre ellas.

## Git

- Mensajes estilo Conventional Commits, como en el historial: `feat: …`, `fix: …`.
- Autor de los commits: `Sxnr <franciscocarrera956@gmail.com>`. **Sin** líneas `Co-Authored-By` ni referencias a Claude o a la sesión en mensajes, PRs, README ni código.
- Subir el trabajo en commits pequeños a medida que se avanza.
- No commitear `.env`, `node_modules/` ni `dist/`.
