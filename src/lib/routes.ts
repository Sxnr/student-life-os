import type { Page } from "../types";

// Ruta (hash) y nombre visible de cada página. Fuente única para la URL y
// para la paleta de comandos.
export const PAGES: Record<Page, { path: string; label: string; keywords?: string }> = {
  hoy: { path: "", label: "Hoy", keywords: "inicio hoy dia agenda resumen" },
  overview: { path: "overview", label: "Overview", keywords: "dashboard pomodoro rueda" },
  courses: { path: "ramos", label: "Ramos", keywords: "cursos courses asignaturas" },
  tasks: { path: "tareas", label: "Tareas", keywords: "pendientes entregas" },
  calendar: { path: "calendario", label: "Calendario", keywords: "eventos fechas" },
  academic: { path: "academico", label: "Academic Life", keywords: "notas tiempo grades" },
  flashcards: { path: "flashcards", label: "Flashcards", keywords: "tarjetas repasar estudiar" },
  recursos: { path: "recursos", label: "Recursos", keywords: "links videos libros" },
  "study-groups": { path: "grupos", label: "Grupos de estudio", keywords: "study groups" },
  roadmap: { path: "roadmap", label: "Roadmap", keywords: "metas hitos objetivos" },
  portfolio: { path: "portafolio", label: "Portafolio", keywords: "portfolio cv proyectos" },
  "habit-tracker": { path: "habitos", label: "Hábitos", keywords: "habit tracker rutina" },
  workout: { path: "entrenamiento", label: "Entrenamiento", keywords: "workout gym ejercicio" },
  suenio: { path: "sueno", label: "Sueño", keywords: "dormir descanso" },
  presupuesto: { path: "presupuesto", label: "Presupuesto", keywords: "finanzas gastos dinero" },
  diario: { path: "diario", label: "Diario", keywords: "journal escribir" },
  gratitud: { path: "gratitud", label: "Gratitud", keywords: "agradecer" },
};

const BY_PATH = new Map(
  (Object.entries(PAGES) as [Page, { path: string }][]).map(([page, m]) => [m.path, page]),
);

/** "#/tareas" → "tasks". Rutas desconocidas caen en Hoy. */
export function pageFromHash(hash: string): Page {
  const path = hash.replace(/^#\/?/, "").split(/[/?]/)[0];
  return BY_PATH.get(path) ?? "hoy";
}

export function hashForPage(page: Page): string {
  return `#/${PAGES[page].path}`;
}
