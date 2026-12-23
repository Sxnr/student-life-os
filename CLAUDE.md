# Student Life OS — Instrucciones para Claude

Dashboard personal para estudiantes universitarios (ramos, tareas, horario, flashcards, roadmap, portfolio, hábitos, finanzas, diario…). SPA en React sin router, con estado en Zustand persistido en `localStorage` y sincronizado con Supabase cuando hay sesión.

Idioma: la UI, los comentarios y los mensajes al usuario van en **español**. Los identificadores de código van en inglés (`addTask`, `sleepEntries`), salvo los nombres de página ya existentes (`suenio`, `presupuesto`, `diario`, `gratitud`, `recursos`).

## Comandos

```bash
npm install
npm run dev        # Vite en http://localhost:5173
npm run build      # vite build (NO corre tsc)
npx tsc -b         # typecheck; hoy falla por variables sin usar
npm run lint       # ESLint; hoy falla (any + variables sin usar)
```

No hay framework de tests todavía. Si se agregan tests, usar **Vitest + @testing-library/react** (encaja con Vite) y añadir `"test": "vitest"` a `package.json`.

Antes de dar por terminado un cambio: `npx tsc -b` y `npm run lint` no deben sumar errores nuevos en los archivos tocados, y `npm run build` debe pasar.

## Stack

React 19 + TypeScript 6 + Vite 8 (con React Compiler vía Babel) · Zustand 5 (`persist`) · Supabase (auth email/Google + Postgres) · Recharts · lucide-react · nanoid · pdfjs-dist. Tailwind 4 está instalado pero casi no se usa.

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
  data/                # Datos por defecto/demo y temas
  pages/*Page.tsx      # Una página por módulo
  components/<módulo>/ # Componentes por dominio; components/ui = Modal, FormField, etc.
```

### Flujo de datos (importante)

1. Las acciones del store actualizan primero el estado local (`set(...)`) — UI optimista.
2. Si hay `userId`, replican el cambio en Supabase usando `toDB.*` (camelCase → snake_case).
3. `initFromDB()` carga todas las tablas filtradas por `user_id` y **reemplaza** el estado local por tabla, solo si la tabla devuelve filas.
4. Tablas en Supabase: `courses, tasks, reminders, timetable_slots, flash_decks, flash_cards, roadmap_goals, milestones, portfolio_profile, skills, portfolio_projects, education, study_groups, habits, workout_sessions, sleep_entries, transactions, diary_entries, gratitude_entries`. Todas tienen `user_id`; la seguridad depende de **RLS** en Supabase.
5. Algunos datos son solo locales (todos, goals, time entries, grades, rueda de la vida, eventos del calendario…).

**Las queries de supabase-js son perezosas**: `supabase.from('x').insert(...)` no envía nada hasta que se hace `await` o `.then()`. Toda escritura nueva tiene que ir con `await` o `.then(({ error }) => …)` y manejar el `error`. Las escrituras fire-and-forget que hay hoy en `useAppStore.ts` no llegan a la base (ver "Deuda conocida").

### Agregar un módulo nuevo

Usar la skill `nuevo-modulo` (`.claude/skills/nuevo-modulo/SKILL.md`): tipos → store (estado, acciones, mappers, `initFromDB`, migración en `useSync`) → tabla con RLS → página → `Page` + `App.tsx` + `SideBar.tsx`.

## Convenciones

- **Estilos**: el proyecto usa casi solo `style={{…}}` inline con variables CSS de `src/index.css` (`--bg`, `--surface`, `--text`, `--text-muted`, `--text-faint`, `--accent`, `--accent-dim`, `--accent-glow`…). Seguir ese patrón y no meter colores hardcodeados, para que los temas (`data/themes.ts`, `useTheme`) sigan funcionando.
- **Estado**: leer del store con selectores (`useAppStore(s => s.tasks)`), no con `useAppStore()` completo. Actualizaciones inmutables (spread/map/filter).
- **IDs**: `nanoid()` se genera en el cliente y se usa también como PK en Supabase.
- **Tipos**: no agregar `any` nuevos. Para filas de la base, tipar el row (`type TaskRow = {...}`) o usar `unknown` y mapear.
- **Imports de tipos**: `import type { … }` (el tsconfig usa `verbatimModuleSyntax`).
- **Archivos**: páginas `XxxPage.tsx`, componentes en PascalCase, hooks `useXxx.ts`.
- Archivos muy grandes (`FlashcardsPage.tsx`, `PortfolioPage.tsx` ~1.7k líneas, `useAppStore.ts` ~1.2k): si los tocas, extrae subcomponentes a `components/<módulo>/` en vez de seguir creciéndolos.

## Seguridad

- `.env` **no se commitea** (ver `.env.example`). Toda variable `VITE_*` queda **incrustada en el bundle público**: ahí solo van valores públicos (URL de Supabase y anon key, siempre que RLS esté activo).
- `VITE_GROQ_API_KEY` (FlashcardsPage) queda expuesta a cualquier visitante. Lo correcto es mover la llamada a Groq a una Supabase Edge Function. No agregues más API keys privadas con prefijo `VITE_`.
- Portfolio y Roadmap piden la API key de OpenAI al usuario en la UI. No la guardes en el store persistido ni en Supabase.
- Cada query va filtrada por `user_id` y el código asume que RLS está activo en todas las tablas. Si creas una tabla nueva, crea también su política RLS.
- Para cambios de auth, inputs o secretos, usar la skill `security-review`.

## Deuda conocida (prioridad)

1. **Las escrituras a Supabase no se ejecutan**: ~50 llamadas en `useAppStore.ts` sin `await`/`.then()`. Al recargar o en otro dispositivo, `initFromDB` trae datos viejos. Solución sugerida: un helper `syncDB(builder)` que haga `.then(({ error }) => error && console.error(...))` y aplicarlo a todas.
2. Los deletes/updates filtran solo por `id`; conviene añadir `.eq('user_id', uid)` como defensa extra además de RLS.
3. La migración inicial sube también los datos demo de `data/defaults.ts`.
4. `useAuth` y `useSync` llaman a `getSession`/`onAuthStateChange` cada uno por su lado; `useSync` no tiene `setUserId`/`initFromDB` en las dependencias del efecto.
5. Bundle único de ~1.1 MB: hacer lazy-load de páginas (`React.lazy`) y de `pdfjs-dist`.
6. `tsc -b` y `lint` en rojo (imports sin usar + `any` en los mappers).
7. El README está desactualizado (dice React 18, solo localStorage, sin Supabase).

## Skills del proyecto (`.claude/skills/`)

| Skill | Cuándo usarla |
|---|---|
| `nuevo-modulo` | Agregar una sección/página nueva con persistencia y sync |
| `frontend-patterns` | Componentes, hooks, rendimiento, accesibilidad en React |
| `coding-standards` | Revisar calidad, nombres, inmutabilidad, tipos |
| `security-review` | Auth, secretos, inputs de usuario, RLS de Supabase |
| `tdd-workflow` | Bugs y features con tests primero (instalar Vitest antes) |

Las cuatro últimas vienen de [ECC](https://github.com/affaan-m/ECC) (licencia MIT, ver `.claude/skills/ECC-LICENSE`). Traen ejemplos de Next.js, Jest, Redis o Solana que no aplican aquí; lo que diga este archivo tiene prioridad sobre ellas.

## Git

- Mensajes estilo Conventional Commits, como en el historial: `feat: …`, `fix: …`.
- No commitear `.env`, `node_modules/` ni `dist/`.
