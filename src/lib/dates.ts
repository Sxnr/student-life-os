/**
 * Fecha local 'YYYY-MM-DD'. No usar `toISOString()` para esto: devuelve la
 * fecha en UTC y en Chile, desde las 21:00 (o 20:00 en verano), ya es "mañana".
 */
export function toLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Hoy (o hoy + n días) en hora local. */
export function localISODate(offsetDays = 0, from: Date = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + offsetDays);
  return toLocalISODate(d);
}
