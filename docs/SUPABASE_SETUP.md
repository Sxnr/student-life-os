# Configurar Supabase desde cero

Guía para conectar Student Life OS a un proyecto **nuevo** de Supabase (por ejemplo, en otra cuenta). Toma unos 20 minutos.

> **¿Ya tenías un proyecto, aunque esté pausado?** Sigue [Reusar un proyecto existente](#reusar-un-proyecto-existente) y vuelve al paso 2.

## 1. Crear el proyecto

1. Entra a <https://supabase.com/dashboard> con la cuenta nueva → **New project**.
2. Nombre: `student-life-os`. Región: la más cercana (para Chile, **South America (São Paulo)**).
3. Genera una contraseña de base de datos y guárdala en tu gestor de contraseñas (la app no la usa, pero la necesitarás para el CLI).
4. Espera 1–2 minutos a que el proyecto quede listo.

## Reusar un proyecto existente

1. En <https://supabase.com/dashboard>, entra a la cuenta donde está el proyecto. Si dice **Paused**, ábrelo y presiona **Restore project**. Tarda unos minutos.
   Si lleva mucho tiempo pausado, Supabase puede no dejar restaurarlo y solo ofrecer descargar un respaldo. En ese caso crea uno nuevo (paso 1).
2. Ejecuta igual el paso 2 con `schema.sql`. Es seguro sobre un proyecto con datos:
   - Crea las tablas que faltan y **agrega las columnas nuevas** a las que ya existen. No borra filas.
   - **Borra todas las políticas RLS anteriores** de esas tablas y deja solo "own rows" (cada usuario ve únicamente sus filas). Si alguna política vieja era permisiva, deja de serlo.
3. La URL y la anon key de un proyecto restaurado son las mismas de antes: revisa que tu `.env` tenga las de **este** proyecto (Project Settings → API).
4. Si al usar la app aparece "No se pudo sincronizar", mira la consola del navegador (`[sync] …`). La causa más probable es una columna antigua marcada `not null` que la app ya no envía; se arregla con `alter table public.<tabla> alter column <columna> drop not null;`.

## 2. Crear las tablas

1. Menú izquierdo → **SQL Editor** → **New query**.
2. Copia **todo** el contenido de [`supabase/schema.sql`](../supabase/schema.sql), pégalo y presiona **Run**.
3. Verifica: en una query nueva ejecuta

   ```sql
   select tablename, rowsecurity from pg_tables where schemaname = 'public' order by 1;
   ```

   Deben aparecer **26 tablas**, todas con `rowsecurity = true`.

## 3. Configurar el login

### Email y contraseña
**Authentication → Sign In / Providers → Email**: viene activado.
- Para desarrollo puedes desactivar **Confirm email** (así no necesitas confirmar el correo para entrar). Actívalo de nuevo antes de compartir la app.

### URLs permitidas
**Authentication → URL Configuration**:
- **Site URL**: `http://localhost:5173` (cámbialo por tu dominio cuando hagas deploy).
- **Redirect URLs**: agrega `http://localhost:5173` y, cuando la tengas, la URL de producción (ej. `https://student.tu-dominio.cl`).

### Google (opcional, pero la app tiene el botón)
1. En <https://console.cloud.google.com> → **APIs & Services → Credentials**.
   - Si ya tienes el cliente OAuth del proyecto anterior, edítalo. Si no: **Create credentials → OAuth client ID → Web application**.
2. En **Authorized redirect URIs** agrega:
   `https://<TU-REF>.supabase.co/auth/v1/callback`
   (`<TU-REF>` es el identificador de tu proyecto, aparece en la URL del dashboard y en Project Settings).
3. Copia el **Client ID** y el **Client secret**.
4. En Supabase → **Authentication → Sign In / Providers → Google** → actívalo y pega ambos valores → **Save**.

## 4. Conectar la app

1. Supabase → **Project Settings → API Keys** (o **Data API**):
   - **Project URL** → `https://<TU-REF>.supabase.co`
   - **anon / publishable key** (la pública; **nunca** la `service_role` / secret).
2. En la carpeta del proyecto:

   ```bash
   cp .env.example .env
   ```

3. Edita `.env`:

   ```
   VITE_SUPABASE_URL=https://<TU-REF>.supabase.co
   VITE_SUPABASE_ANON_KEY=<tu anon o publishable key>
   ```

   Borra `VITE_GROQ_API_KEY` si la tenías: ya no se usa.
4. Reinicia el servidor (`Ctrl+C` y `npm run dev`). Vite solo lee `.env` al arrancar.

## 5. IA de flashcards (Edge Function)

La key de Groq ahora vive en Supabase, no en el navegador.

1. Crea una key nueva en <https://console.groq.com/keys> (la anterior quedó expuesta: revócala).
2. Desde la carpeta del proyecto:

   ```bash
   npx supabase login
   ```

   ```bash
   npx supabase link --project-ref <TU-REF>
   ```

   ```bash
   npx supabase secrets set GROQ_API_KEY=<tu-key-de-groq>
   ```

   ```bash
   npx supabase functions deploy ai-flashcards
   ```

3. Prueba: Flashcards → generar con IA. Si dice "La función de IA no está desplegada", revisa el paso de `deploy`.

## 6. Traer tus datos

Los datos que ya tienes en este navegador se suben solos la primera vez que inicias sesión en el proyecto nuevo (la base está vacía, así que se migran).

- Hazlo **en el mismo navegador** donde usabas la app, con la misma URL (`http://localhost:5173`).
- Los datos de ejemplo (ramos y tareas demo) **no** se suben.
- Si quieres asegurarte de tener lo último del proyecto viejo, antes de cambiar el `.env` abre la app una vez con el `.env` anterior e inicia sesión: eso descarga todo a este navegador.

## 7. Publicar

- **Tu propio servidor** (Docker, nginx, Apache, Caddy): sigue [DEPLOY.md](DEPLOY.md).
- **Vercel / Netlify**: agrega las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, build command `npm run build`, output `dist`.

En ambos casos agrega la URL de producción en Supabase → **URL Configuration** (Site URL y Redirect URLs).

## Checklist final

- [ ] 26 tablas con RLS activo
- [ ] Login con email funciona
- [ ] Login con Google funciona (redirect URI de Google y URLs de Supabase)
- [ ] Crear una tarea, recargar: sigue ahí
- [ ] Abrir en otro navegador / modo incógnito e iniciar sesión: aparece la tarea
- [ ] Generar flashcards con IA funciona
- [ ] No aparece el aviso "No se pudo sincronizar…"

## Problemas comunes

| Síntoma | Causa probable |
|---|---|
| Se queda en "Cargando…" ~5 s y vuelve al login | URL o key mal copiadas en `.env`, o no reiniciaste `npm run dev` |
| `Invalid login credentials` tras registrarte | Falta confirmar el correo (desactiva **Confirm email** o revisa tu bandeja) |
| Google redirige a un error `redirect_uri_mismatch` | Falta `https://<TU-REF>.supabase.co/auth/v1/callback` en Google Cloud |
| Google vuelve a otra URL | Falta tu URL en **Redirect URLs** de Supabase |
| Aviso "No se pudo sincronizar" | No ejecutaste `schema.sql`, o lo ejecutaste a medias. Mira el error en la consola del navegador (`[sync] …`) |
