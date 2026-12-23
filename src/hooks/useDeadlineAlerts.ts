import { useEffect } from "react";
import { useAppStore } from "../store/useAppStore";
import { notificationPermission, notify, pendingAlerts } from "../lib/notify";

const SENT_KEY = "student-life-os:alerts-sent";
// Cada minuto: los recordatorios tienen hora exacta.
const CHECK_EVERY_MS = 60 * 1000;

function loadSent(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(SENT_KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}

function saveSent(sent: Set<string>) {
  try {
    // Solo se guardan las últimas 200 claves para no crecer sin límite
    localStorage.setItem(SENT_KEY, JSON.stringify([...sent].slice(-200)));
  } catch {
    // Almacenamiento lleno o bloqueado: a lo más se repite un aviso
  }
}

/** Avisa (una vez por ítem) de entregas de hoy/mañana, eventos de hoy y recordatorios. */
export function useDeadlineAlerts() {
  const tasks = useAppStore((s) => s.tasks);
  const events = useAppStore((s) => s.events);
  const reminders = useAppStore((s) => s.reminders);

  useEffect(() => {
    function check() {
      if (notificationPermission() !== "granted") return;
      const sent = loadSent();
      const fresh = pendingAlerts(tasks, events, new Date(), reminders).filter((a) => !sent.has(a.key));
      fresh.forEach((a) => {
        notify(a.title, a.body, a.key);
        sent.add(a.key);
      });
      if (fresh.length) saveSent(sent);
    }
    check();
    const t = setInterval(check, CHECK_EVERY_MS);
    return () => clearInterval(t);
  }, [tasks, events, reminders]);
}
