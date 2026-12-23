import { useEffect, useState } from "react";
import { CloudOff, X } from "lucide-react";
import { onSyncError } from "../../lib/sync";

// Aviso discreto cuando una escritura a Supabase falla. Los datos siguen
// guardados en este navegador, pero no llegaron a la nube.
export default function SyncErrorToast() {
  const [count, setCount] = useState(0);

  useEffect(() => onSyncError(() => setCount((c) => c + 1)), []);

  useEffect(() => {
    if (!count) return;
    const t = setTimeout(() => setCount(0), 8000);
    return () => clearTimeout(t);
  }, [count]);

  if (!count) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        right: 16,
        bottom: 16,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        gap: 10,
        maxWidth: 360,
        padding: "10px 12px",
        borderRadius: 10,
        background: "var(--surface-3)",
        border: "1px solid var(--surface-4)",
        color: "var(--text)",
        fontSize: 12,
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
      }}
    >
      <CloudOff size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
      <span style={{ textWrap: "pretty" }}>
        No se pudo sincronizar {count > 1 ? `${count} cambios` : "un cambio"} con la
        nube. Quedó guardado en este navegador.
      </span>
      <button
        onClick={() => setCount(0)}
        aria-label="Cerrar aviso"
        style={{
          background: "none",
          border: "none",
          color: "var(--text-faint)",
          cursor: "pointer",
          padding: 4,
          display: "flex",
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
