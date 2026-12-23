// Utilidades para guardar links como recursos.
import type { ResourceType } from "../types";

/** Agrega https:// si el usuario pegó el link sin protocolo. Devuelve null si no es una URL válida. */
export function normalizeUrl(raw: string): string | null {
  const text = raw.trim();
  if (!text) return null;
  const withProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withProtocol);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".") && url.hostname !== "localhost") return null;
    return url.toString();
  } catch {
    return null;
  }
}

const RULES: [RegExp, ResourceType][] = [
  [/(youtube\.com|youtu\.be|vimeo\.com|twitch\.tv)/i, "video"],
  [/\.pdf($|\?)|docs\.google\.com|notion\.(so|site)|drive\.google\.com/i, "doc"],
  [/github\.com|gitlab\.com|codepen\.io|codesandbox\.io|stackblitz\.com|figma\.com/i, "tool"],
  [/(books\.google|goodreads\.com|oreilly\.com)/i, "book"],
  [/medium\.com|dev\.to|substack\.com|wikipedia\.org|\/blog\//i, "article"],
];

/** Adivina el tipo de recurso a partir de la URL. */
export function guessResourceType(url: string): ResourceType {
  for (const [re, type] of RULES) if (re.test(url)) return type;
  return "other";
}

/** Título por defecto: el dominio sin "www." */
export function titleFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
