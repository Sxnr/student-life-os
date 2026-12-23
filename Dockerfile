# ── Build ─────────────────────────────────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Valores PÚBLICOS de Supabase: quedan incrustados en el JavaScript del sitio.
# Nunca pases aquí claves privadas (service_role, Groq, OpenAI).
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
RUN test -n "$VITE_SUPABASE_URL" && test -n "$VITE_SUPABASE_ANON_KEY" \
  || (echo "Faltan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY (ver docs/DEPLOY.md)" && exit 1)
RUN npm run build

# ── Servidor ──────────────────────────────────────────────────────────
FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
