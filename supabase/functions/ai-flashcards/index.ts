// Supabase Edge Function: genera flashcards con Groq sin exponer la API key.
//
// Despliegue (una vez):
//   supabase functions deploy ai-flashcards
//   supabase secrets set GROQ_API_KEY=gsk_...
//
// Supabase verifica el JWT del usuario antes de llegar aquí (verify_jwt por
// defecto), así que solo usuarios con sesión iniciada pueden usarla.

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MAX_CHARS = 2000;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: { message: "Método no permitido" } }, 405);

  const key = Deno.env.get("GROQ_API_KEY");
  if (!key) return json({ error: { message: "Falta el secreto GROQ_API_KEY en Supabase" } }, 500);

  let content = "";
  try {
    const body = await req.json();
    content = typeof body?.content === "string" ? body.content : "";
  } catch {
    return json({ error: { message: "JSON inválido" } }, 400);
  }
  if (!content.trim()) return json({ error: { message: "Falta el contenido" } }, 400);

  const groq = await fetch(GROQ_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `Genera flashcards educativas. Responde SOLO con JSON sin markdown.
IMPORTANTE: No uses comillas dentro del texto, usa solo caracteres simples.
Formato exacto: [{"front":"pregunta","back":"respuesta"}]
Entre 5 y 10 flashcards. Sin saltos de línea dentro de los valores.`,
        },
        { role: "user", content: `Genera flashcards:\n\n${content.slice(0, MAX_CHARS)}` },
      ],
      temperature: 0.7,
      max_tokens: 1200,
    }),
  });

  // Se reenvía el status (p. ej. 429) para que el cliente pueda reintentar.
  return new Response(await groq.text(), {
    status: groq.status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
});
