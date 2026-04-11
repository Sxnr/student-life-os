<div align="center">

# 🎓 Student Life OS

**Tu sistema operativo universitario personal**

Un dashboard todo-en-uno para estudiantes universitarios: gestiona ramos, tareas, horarios, finanzas, portafolio profesional y más — todo desde un solo lugar, con datos guardados localmente en tu navegador.

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Zustand](https://img.shields.io/badge/Zustand-persist-FF6B35?style=flat-square)](https://zustand-demo.pmnd.rs/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

</div>

---

## ✨ Funcionalidades

| Módulo | Descripción |
|---|---|
| 📚 **Ramos** | Registra tus cursos con horario, profesor y créditos |
| ✅ **Tareas** | Gestiona deadlines con prioridad y estado |
| 📅 **Horario** | Vista semanal de todas tus clases |
| 💰 **Finanzas** | Controla ingresos, gastos y presupuesto mensual |
| 💼 **Portfolio** | Perfil profesional con skills, proyectos y educación |
| 🗺️ **Roadmap** | Planifica tus metas a corto y largo plazo |
| 🤖 **Bio con IA** | Genera tu bio profesional usando GPT-4o mini |

## 💾 Persistencia de datos

Todos los datos se guardan automáticamente en el `localStorage` de tu navegador usando **Zustand Persist**. No necesitas cuenta ni servidor — cada usuario tiene sus datos almacenados localmente. Si cierras la página y vuelves, todo sigue exactamente igual.

## 🚀 Instalación

### Requisitos

- Node.js 18+
- npm / pnpm / yarn

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/TU_USUARIO/student-life-os.git
cd student-life-os

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173) en tu navegador.

### Comandos disponibles

```bash
npm run dev       # Servidor de desarrollo
npm run build     # Build de producción
npm run preview   # Vista previa del build
npm run lint      # Linter
```

## 🗂️ Estructura del proyecto

```
student-life-os/
├── src/
│   ├── components/
│   │   ├── ui/             # Componentes base (Modal, FormField, Button…)
│   │   └── layout/         # Sidebar, TopBar, Layout
│   ├── pages/
│   │   ├── CoursesPage.tsx
│   │   ├── TasksPage.tsx
│   │   ├── SchedulePage.tsx
│   │   ├── FinancesPage.tsx
│   │   ├── PortfolioPage.tsx
│   │   └── RoadmapPage.tsx
│   ├── store/
│   │   └── useAppStore.ts  # Estado global (Zustand + persist)
│   ├── types/
│   │   └── index.ts        # Tipos TypeScript
│   ├── App.tsx
│   └── main.tsx
├── public/
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## 🛠️ Stack tecnológico

- **Frontend:** React 18 + TypeScript
- **Build tool:** Vite 5
- **Estado global:** Zustand con middleware `persist`
- **Iconos:** Lucide React
- **IA (opcional):** OpenAI API (GPT-4o mini) para generación de bio
- **Estilos:** CSS-in-JS con variables CSS personalizadas

## 🎨 Temas

La app incluye modo **claro** y **oscuro** con toggle en el sidebar. La preferencia del sistema se detecta automáticamente y también se persiste entre sesiones.

## 🤖 Función de IA (opcional)

El módulo de Portfolio incluye un botón **"Bio IA"** que genera una bio profesional usando GPT-4o mini de OpenAI. Para usarlo necesitas una API Key de OpenAI — **no se almacena en ningún lugar**, solo se usa para esa petición puntual.

## 🌐 Deploy

El proyecto es 100% estático — puede hostearse en cualquier plataforma:

```bash
# Build de producción
npm run build
# La carpeta dist/ contiene todo lo necesario para el deploy
```

Plataformas recomendadas: **Vercel**, **Netlify**, **GitHub Pages**.

## 📝 Licencia

MIT © [Francisco Carrera](https://github.com/Sxnr)

---

<div align="center">
  Hecho con ☕ por <a href="https://github.com/Sxnr">Francisco Carrera</a>
</div>
