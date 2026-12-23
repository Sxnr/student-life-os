---
name: nuevo-modulo
description: Checklist para agregar un módulo/página nueva a Student Life OS con estado en Zustand, persistencia local y sincronización con Supabase. Usar cuando se pida una sección nueva (p. ej. "agrega un tracker de lectura") o una entidad nueva que deba guardarse.
---

# Agregar un módulo nuevo

Sigue los pasos en orden. Usa como modelo un módulo simple que ya exista, por ejemplo `habits` o `sleepEntries`.

## 1. Tipos — `src/types/index.ts`
- Agrega la interfaz de dominio en camelCase (`ReadingEntry { id: string; bookTitle: string; … }`).
- Agrega el slug de la página al union `Page` (kebab-case o el nombre en español que ya se use).

## 2. Store — `src/store/useAppStore.ts`
- En `AppState` declara el estado (`readingEntries: ReadingEntry[]`) y las acciones (`addReadingEntry`, `updateReadingEntry`, `deleteReadingEntry`).
- Agrega mappers tipados en `fromDB` y, si algún campo tiene otro nombre en la base, también en `toDB` (camelCase ↔ snake_case). No uses `any`: tipa el row.
- Implementa las acciones con UI optimista y **ejecuta la query de verdad**:

```ts
addReadingEntry: (data) => {
  const id = nanoid()
  const uid = get().userId
  set((s) => ({ readingEntries: [...s.readingEntries, { ...data, id }] }))
  if (uid)
    syncDB(
      "reading_entries.insert",
      supabase.from("reading_entries").insert({ ...toDB.reading(data), id, user_id: uid }),
    )
},
deleteReadingEntry: (id) => {
  set((s) => ({ readingEntries: s.readingEntries.filter((e) => e.id !== id) }))
  const uid = get().userId
  if (uid)
    syncDB(
      "reading_entries.delete",
      supabase.from("reading_entries").delete().eq("id", id).eq("user_id", uid),
    )
},
```

  Nunca dejes un `supabase.from(...)` sin `syncDB` (o `await`): las queries son perezosas y no se envían.
  Agrega un caso al test `src/store/__tests__/useAppStore.sync.test.ts`.

- En `initFromDB` agrega la query al `Promise.all` y la asignación en el `set` final, siguiendo el mismo patrón `rows?.length ? rows.map(fromDB.x) : get().x`.
- Si el estado debe persistir en local, revisa la config de `persist` (al final del archivo).

## 3. Migración — `src/hooks/useSync.ts`
- En `migrateLocalToSupabase` agrega el bloque `if (store.readingEntries.length) ops.push(...)` con el mapeo a snake_case.

## 4. Base de datos (Supabase)
Agrega la tabla (con su RLS) a `supabase/schema.sql` y entrega al usuario el SQL para que lo ejecute (no tienes acceso a la base):

```sql
create table public.reading_entries (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  book_title text not null,
  created_at timestamptz default now()
);
alter table public.reading_entries enable row level security;
create policy "own rows" on public.reading_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

## 5. UI
- Crea `src/pages/ReadingPage.tsx`. Si la página crece, separa los componentes en `src/components/reading/`.
- Estilos inline con variables CSS (`var(--surface)`, `var(--text)`, `var(--accent)`…), igual que las demás páginas. Iconos de `lucide-react`.
- Reutiliza `components/ui/Modal.tsx` y `FormField.tsx` para los formularios.
- Lee del store con selectores: `const entries = useAppStore((s) => s.readingEntries)`.

## 6. Navegación
- `src/App.tsx`: agrega la entrada al mapa `page`.
- `src/components/layout/SideBar.tsx`: agrega `{ icon, label, page }` en la sección que corresponda.

## 7. Verificación
- `npm run typecheck`, `npm run lint` y `npm test` en verde.
- `npm run build` pasa.
- Prueba manual: crea, edita y borra un ítem; recarga; con sesión iniciada, revisa en la consola que no aparezcan `[sync] … error`.
