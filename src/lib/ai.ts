import { supabase } from "./supabase";

/**
 * Llama a la Edge Function `ai-flashcards` (la key de Groq vive en Supabase).
 * Devuelve la Response tal cual para que el llamador maneje 429/errores.
 */
export async function requestFlashcards(content: string): Promise<Response> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Inicia sesión para usar la IA");

  return fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-flashcards`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({ content }),
  });
}
