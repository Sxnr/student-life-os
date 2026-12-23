# Publicar en tu propio servidor

La app es un sitio estático (HTML + JS). El servidor solo entrega archivos: los datos y el login viven en Supabase. La navegación usa `#/` (`https://tu-dominio.cl/#/tareas`), así que **no hace falta configurar reescrituras de rutas**, y el build funciona tanto en la raíz del dominio como en una subcarpeta (`https://tu-dominio.cl/student-os/`).

Antes de empezar, termina [SUPABASE_SETUP.md](SUPABASE_SETUP.md) (tablas, login y, si quieres, la función de IA).

## Requisitos

- Un dominio o subdominio apuntando a tu servidor.
- **HTTPS**. Sin HTTPS no funcionan las notificaciones, la instalación como app ni el login con Google.
- Docker (opción A) o Node 20+ en tu computador para compilar (opción B).

## Opción A · Docker (recomendada)

En el servidor:

```bash
git clone https://github.com/Sxnr/student-life-os.git
cd student-life-os
cp .env.example .env      # completa VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
docker compose up -d --build
```

La app queda en `http://<servidor>:8080` (cambia el puerto con `PORT=3000` en el `.env`). El contenedor usa nginx con la configuración de [`deploy/nginx.conf`](../deploy/nginx.conf): caché larga para `assets/`, `index.html` y el service worker siempre frescos, gzip y cabeceras de seguridad básicas.

Para el HTTPS, pon delante tu proxy de siempre (nginx, Caddy, Traefik, el panel de tu hosting…). Ejemplo con **Caddy**, que saca el certificado solo:

```caddy
student.tu-dominio.cl {
    reverse_proxy localhost:8080
}
```

### Actualizar

```bash
git pull
docker compose up -d --build
```

Las variables `VITE_*` se incrustan al **compilar**: si cambias el `.env`, vuelve a ejecutar el `--build`.

## Opción B · Copiar los archivos a un servidor web

1. En tu computador, con el `.env` completo:

   ```bash
   npm ci
   npm run build
   ```

2. Sube el **contenido** de `dist/` a la carpeta pública del servidor (por ejemplo `/var/www/student-os/`) con `scp`, `rsync` o el administrador de archivos del hosting.

3. Configura el servidor:
   - **nginx**: usa [`deploy/nginx.conf`](../deploy/nginx.conf) cambiando `root` por tu carpeta, y `listen`/`server_name` por tu dominio (o pon sus `location` dentro de tu `server` existente).
   - **Apache / hosting compartido**: no necesita nada especial. Opcionalmente, para que `index.html` y `sw.js` no queden en caché, agrega un `.htaccess`:

     ```apache
     <FilesMatch "(index\.html|sw\.js|\.webmanifest)$">
       Header set Cache-Control "no-cache"
     </FilesMatch>
     <IfModule mod_mime.c>
       AddType application/manifest+json .webmanifest
     </IfModule>
     ```

   - **Caddy**:

     ```caddy
     student.tu-dominio.cl {
         root * /var/www/student-os
         file_server
         encode gzip
     }
     ```

## Después de publicar: Supabase

En Supabase → **Authentication → URL Configuration**:

- **Site URL**: tu URL pública, por ejemplo `https://student.tu-dominio.cl` (o `https://tu-dominio.cl/student-os/`).
- **Redirect URLs**: agrega esa misma URL. Deja también `http://localhost:5173` si sigues desarrollando en local.

Sin esto, el login con Google y los correos de confirmación te devuelven a `localhost`.

La función de IA (`ai-flashcards`) vive en Supabase, no en tu servidor: no hay que hacer nada más con ella.

## Comprobar

- [ ] La URL abre la pantalla de login (si ves "Falta configurar Supabase", el build se hizo sin `.env`).
- [ ] Login con email y con Google vuelven a tu dominio.
- [ ] Crear una tarea, abrir la app en el celular con la misma cuenta: aparece.
- [ ] En el celular, el menú del navegador ofrece **Instalar app / Agregar a pantalla de inicio**.
- [ ] En **Hoy → Activar avisos**, los recordatorios con hora llegan como notificación (con la app abierta o en segundo plano reciente).

## Problemas comunes

| Síntoma | Causa probable |
|---|---|
| Pantalla "Falta configurar Supabase" | El build no vio `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`. Revisa el `.env` y recompila |
| Tras un deploy sigue la versión vieja | Algún proxy o CDN está cacheando `index.html`. Debe ir con `Cache-Control: no-cache` |
| No aparece "Activar avisos" o no llegan | El sitio no está en HTTPS, o el navegador bloqueó las notificaciones para el dominio |
| Google vuelve a `localhost` | Falta tu dominio en **Redirect URLs** de Supabase |
| `docker compose` falla con "Faltan VITE_SUPABASE_URL…" | El `.env` no está junto a `docker-compose.yml` o le faltan valores |
