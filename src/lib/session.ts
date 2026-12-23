// Sesión de Supabase: UNA sola suscripción a onAuthStateChange para toda la app.
// useAuth lee el estado; useSync reacciona a los eventos con onAuthEvent.
import { create } from "zustand";
import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type AuthEventHandler = (event: AuthChangeEvent, session: Session | null) => void;

export const useSession = create<{ user: User | null; loading: boolean }>(() => ({
  user: null,
  loading: true,
}));

const handlers = new Set<AuthEventHandler>();
let started = false;
let lastSession: Session | null | undefined; // undefined = todavía no se sabe

function start() {
  if (started) return;
  started = true;
  // Respaldo: si Supabase no responde en 5 s, se muestra el login igual
  const timeout = setTimeout(() => useSession.setState({ loading: false }), 5000);

  supabase.auth.onAuthStateChange((event, session) => {
    clearTimeout(timeout);
    lastSession = session;
    useSession.setState({ user: session?.user ?? null, loading: false });
    // Diferido: llamar a Supabase dentro de este callback puede bloquear auth-js
    setTimeout(() => handlers.forEach((h) => h(event, session)), 0);
  });
}

/** Escucha los cambios de sesión. Si la sesión ya se conocía, la entrega como INITIAL_SESSION. */
export function onAuthEvent(handler: AuthEventHandler): () => void {
  handlers.add(handler);
  if (started && lastSession !== undefined) {
    const session = lastSession;
    setTimeout(() => handler("INITIAL_SESSION", session), 0);
  }
  start();
  return () => {
    handlers.delete(handler);
  };
}

export function ensureSessionStarted(): void {
  start();
}
