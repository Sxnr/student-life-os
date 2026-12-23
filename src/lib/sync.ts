// Ejecuta una query de Supabase en segundo plano y reporta errores.
//
// Las queries de supabase-js son perezosas: no se envían hasta que alguien
// llama a `.then()` / `await`. Las acciones del store son síncronas (UI
// optimista), así que usan este helper para disparar la escritura sin
// bloquear la interfaz.

type SyncResult = { error: { message: string } | null };

export type SyncErrorListener = (label: string, message: string) => void;

const listeners = new Set<SyncErrorListener>();

/** Suscribirse a errores de sincronización (p. ej. para mostrar un aviso). */
export function onSyncError(listener: SyncErrorListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function report(label: string, message: string) {
  console.error(`[sync] ${label}: ${message}`);
  listeners.forEach((l) => l(label, message));
}

export function syncDB(label: string, query: PromiseLike<SyncResult>): void {
  Promise.resolve(query).then(
    ({ error }) => {
      if (error) report(label, error.message);
    },
    (err: unknown) => report(label, err instanceof Error ? err.message : String(err)),
  );
}
