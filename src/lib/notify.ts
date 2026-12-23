// Notificaciones del navegador y sonido. Funcionan mientras la app está
// abierta en alguna pestaña (no hay servidor de push).
import type { CalendarEvent, Reminder, Task } from "../types";
import { localISODate } from "./dates";
import { parseDueAt } from "./reminders";

/** Cuánto antes de la hora se avisa un recordatorio, y hasta cuándo se sigue avisando si la app estaba cerrada. */
const REMINDER_LEAD_MS = 10 * 60 * 1000;
const REMINDER_GRACE_MS = 2 * 60 * 60 * 1000;

export function notificationsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function notificationPermission(): NotificationPermission | "unsupported" {
  return notificationsSupported() ? Notification.permission : "unsupported";
}

export async function requestNotifications(): Promise<boolean> {
  if (!notificationsSupported()) return false;
  if (Notification.permission === "granted") return true;
  return (await Notification.requestPermission()) === "granted";
}

export function notify(title: string, body: string, tag?: string): void {
  if (notificationPermission() !== "granted") return;
  void showNotification(title, { body, tag, icon: new URL("icons/icon-192.png", document.baseURI).href });
}

async function showNotification(title: string, options: NotificationOptions): Promise<void> {
  // En móviles solo se puede notificar desde el service worker
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) {
      await registration.showNotification(title, options);
      return;
    }
  } catch {
    // Sin service worker: se intenta con la API directa
  }
  try {
    new Notification(title, options);
  } catch {
    // El navegador no permite notificar desde la página
  }
}

/** Registra el service worker (solo en producción, para no interferir con Vite en desarrollo). */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((e: unknown) => {
      console.warn("[sw] no se pudo registrar:", e instanceof Error ? e.message : e);
    });
  });
}

/** Campanita corta generada con Web Audio (sin archivos de sonido). */
export function playChime(): void {
  try {
    const ctx = new AudioContext();
    [880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.65);
    });
    setTimeout(() => void ctx.close(), 1200);
  } catch {
    // Sin audio disponible: no pasa nada
  }
}

export interface Alert {
  key: string;
  title: string;
  body: string;
}

/** Qué avisar ahora: tareas que vencen hoy o mañana, eventos de hoy y recordatorios a punto de cumplirse. */
export function pendingAlerts(tasks: Task[], events: CalendarEvent[], now: Date, reminders: Reminder[] = []): Alert[] {
  const today = localISODate(0, now);
  const tomorrow = localISODate(1, now);
  const alerts: Alert[] = [];
  for (const t of tasks) {
    if (t.status === "done" || !t.due) continue;
    if (t.due === today)
      alerts.push({ key: `task:${t.id}:${today}:due-today`, title: "Entrega hoy", body: t.subject ? `${t.name} · ${t.subject}` : t.name });
    else if (t.due === tomorrow)
      alerts.push({ key: `task:${t.id}:${today}:due-tomorrow`, title: "Entrega mañana", body: t.subject ? `${t.name} · ${t.subject}` : t.name });
  }
  for (const e of events) {
    if (e.date === today)
      alerts.push({ key: `event:${e.id}:${today}`, title: "Hoy en tu calendario", body: e.description ? `${e.title} · ${e.description}` : e.title });
  }
  for (const r of reminders) {
    const due = parseDueAt(r.dueAt);
    if (!due) continue;
    const diff = due.getTime() - now.getTime();
    if (diff <= REMINDER_LEAD_MS && diff >= -REMINDER_GRACE_MS) {
      const time = r.dueAt!.slice(11);
      alerts.push({ key: `reminder:${r.id}:${r.dueAt}`, title: "Recordatorio", body: `${r.title} · ${time}` });
    }
  }
  return alerts;
}
