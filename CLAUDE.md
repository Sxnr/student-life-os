# Student Life OS — Instrucciones para Claude

Dashboard personal para estudiantes universitarios (ramos, tareas, horario, flashcards, roadmap, portfolio, hábitos, finanzas, diario…). SPA en React con rutas por hash propias (sin librería de router), con estado en Zustand persistido en `localStorage` y sincronizado con Supabase cuando hay sesión.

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

React 19 + TypeScript 6 + Vite 8 (con React Compiler vía Babel) · Zustand 5 (`persist`) · Supabase (auth email/Google + Postgres) · Recharts · lucide-react · nanoid · pdfjs-dist. Tailwind 4 está instalado pero casi no se usa. Las páginas (salvo Hoy, Overview y Auth) se cargan con `React.lazy`; `pdfjs-dist` se importa dinámicamente al subir un PDF.

## Arquitectura

```
src/
  App.tsx              # Página actual vía useHashRoute + mapa Record<Page, ReactNode>; Ctrl+K abre CommandPalette
  main.tsx
  types/index.ts       # Todos los tipos de dominio + el union `Page`
  store/useAppStore.ts # ÚNICO store global: estado, acciones, mappers fromDB/toDB, initFromDB
  hooks/
    useAuth.ts         # Lee la sesión de lib/session.ts + signIn/signUp/signOut
    useSync.ts         # Escucha onAuthEvent: al loguear migra datos locales → Supabase y llama initFromDB
    useMediaQuery.ts   # Breakpoint móvil (820 px, igual que .app-shell en index.css)
    useTheme.ts        # Aplica tema/acento como variables CSS
    useHashRoute.ts    # Página ↔ URL (#/tareas); botón Atrás y título de la pestaña
    useDeadlineAlerts.ts # Notificaciones de entregas/eventos (1 vez por día e ítem)
  lib/supabase.ts      # Cliente Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)
  lib/sync.ts          # syncDB(label, query): ejecuta la escritura y reporta errores; onSyncError para la UI
  lib/routes.ts        # PAGES: path y nombre de cada página (fuente única para URL y paleta)
  lib/dates.ts         # toLocalISODate / localISODate. NUNCA usar toISOString() para "hoy" (es UTC)
  lib/today.ts         # Lógica de la vista Hoy (clases, entregas, hábitos)
  lib/grades.ts        # Promedios y nota necesaria (escala 1-7)
  lib/srs.ts           # Repetición espaciada SM-2 para flashcards
  lib/ics.ts           # Exportación .ics y enlaces de Google Calendar
  lib/notify.ts        # Notificaciones (vía service worker si existe), sonido y registro de public/sw.js
  lib/session.ts       # ÚNICA suscripción a onAuthStateChange; no crees otra
  lib/reminders.ts     # Recordatorios con fecha y hora reales (dueAt "YYYY-MM-DDTHH:mm")
  lib/resources.ts     # normalizeUrl (rechaza javascript: y similares) y tipo de recurso por URL
  lib/ai.ts            # Llamada a la Edge Function de IA
  components/ui/SyncErrorToast.tsx  # Aviso cuando falla una sincronización
public/sw.js           # Service worker mínimo (sin caché): instalar como app y notificar en móvil
deploy/nginx.conf, Dockerfile, docker-compose.yml  # Producción (ver docs/DEPLOY.md)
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
4. Tablas en Supabase (26, ver `supabase/schema.sql`): además de las de cada módulo, `todos, goals, calendar_events, time_entries, subject_grades` (notas como jsonb), `resources` y `user_settings` (rueda de la vida y tema). `study_groups.sessions` y los campos SRS de `flash_cards` también se sincronizan. Todas tienen `user_id`; la seguridad depende de **RLS** en Supabase. Si cambias columnas, actualiza `supabase/schema.sql` (idempotente, se valida con PGlite) y los mappers.
5. Primer login: `migrateLocalToSupabase` (tablas originales, si el usuario no tiene tasks) y `migrateLocalOnlyModules` (tablas nuevas, cada una solo si está vacía en remoto). Los hijos (flash_cards, milestones) se insertan después de sus padres por las FK.

**Las queries de supabase-js son perezosas**: `supabase.from('x').insert(...)` no envía nada hasta que se hace `await` o `.then()`. Toda escritura desde el store va envuelta en `syncDB(...)`; nunca dejes un `supabase.from(...)` suelto. Hay tests que lo verifican.

`initFromDB` reemplaza cada tabla con lo de la base. Si un campo vive solo en local, hay que preservarlo explícitamente al mezclar.

Para módulos simples usa los helpers del store `remoteInsert / remoteUpdate / remoteDelete(table, uid, …)`.

**Lógica nueva = función pura en `src/lib/` con su test**, y el componente solo la muestra. Para probar la UI con sesión sin tocar Supabase real: levantar Vite con `VITE_SUPABASE_URL=http://127.0.0.1:9` y sembrar `localStorage['sb-127-auth-token']` con una sesión falsa (no expirada) y `localStorage['student-life-os']` con el estado.

### Agregar un módulo nuevo

Usar la skill `nuevo-modulo` (`.claude/skills/nuevo-modulo/SKILL.md`): tipos → store (estado, acciones, mappers, `initFromDB`, migración en `useSync`) → tabla con RLS → página → `Page` + `App.tsx` + `SideBar.tsx`.

## Convenciones

- **Móvil**: bajo 820 px el sidebar es un menú deslizable. Las grillas de layout de página llevan `className="stack-mobile"` para pasar a una columna; las grillas internas (filas, calendario) no.
- **URLs del usuario**: todo `href` con datos del usuario pasa por `normalizeUrl()` (`lib/resources.ts`).
- **Rutas de archivos**: `vite.config.ts` usa `base: './'`. Referencia archivos de `public/` con rutas relativas (`icons/x.png`), nunca con `/` inicial desde el código.
- **Estilos**: el proyecto usa casi solo `style={{…}}` inline con variables CSS de `src/index.css` (`--bg`, `--surface`, `--text`, `--text-muted`, `--text-faint`, `--accent`, `--accent-dim`, `--accent-glow`…). Seguir ese patrón y no meter colores hardcodeados, para que los temas (`data/themes.ts`, `useTheme`) sigan funcionando.
- **Estado**: leer del store con selectores (`useAppStore(s => s.tasks)`), no con `useAppStore()` completo. Actualizaciones inmutables (spread/map/filter).
- **IDs**: `nanoid()` se genera en el cliente y se usa también como PK en Supabase.
- **Tipos**: no agregar `any`. Las filas crudas de Supabase usan el alias `DBRow` solo dentro de los mappers. En `catch`, usar `e: unknown` + `e instanceof Error`.
- **Imports de tipos**: `import type { … }` (el tsconfig usa `verbatimModuleSyntax`).
- **Archivos**: páginas `XxxPage.tsx`, componentes en PascalCase, hooks `useXxx.ts`.
- **Fechas**: siempre `localISODate()` / `toLocalISODate(d)` de `lib/dates.ts`.
- Archivos muy grandes (`PortfolioPage.tsx` ~1.7k líneas, `FlashcardsPage.tsx` ~1.4k, `useAppStore.ts` ~1.5k): si los tocas, extrae subcomponentes a `components/<módulo>/` en vez de seguir creciéndolos.

## Seguridad

- `.env` **no se commitea** (ver `.env.example`). Toda variable `VITE_*` queda **incrustada en el bundle público**: ahí solo van valores públicos (URL de Supabase y anon key, siempre que RLS esté activo).
- La IA de flashcards pasa por la Edge Function `ai-flashcards` (`src/lib/ai.ts`); la key de Groq es un secreto de Supabase. No agregues API keys privadas con prefijo `VITE_`.
- Portfolio y Roadmap piden la API key de OpenAI al usuario en la UI. No la guardes en el store persistido ni en Supabase.
- Cada query va filtrada por `user_id` y el código asume que RLS está activo en todas las tablas. Si creas una tabla nueva, crea también su política RLS.
- Para cambios de auth, inputs o secretos, usar la skill `security-review`.

## Deuda conocida (prioridad)

1. No hay tipos generados del esquema (`supabase gen types typescript`); `DBRow` es un `Record<string, any>`.
2. Las notificaciones necesitan la app abierta (o recién cerrada): no hay Web Push desde el servidor.
3. `PortfolioPage.tsx` (~1.7k líneas) y `FlashcardsPage.tsx` (~1.4k) piden ser divididos.
4. Los recordatorios antiguos con fecha en texto libre (`date`) se muestran tal cual, pero no se avisan ni se exportan.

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
