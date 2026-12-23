import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Rutas relativas: el build funciona en la raíz del dominio o en una subcarpeta
  // (https://mi-servidor.cl/student-os/) sin cambiar nada. La navegación usa #/,
  // así que el servidor no necesita reglas de reescritura.
  base: './',
  plugins: [react(), tailwindcss()],
})