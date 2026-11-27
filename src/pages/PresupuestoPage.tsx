import { useState } from "react";
import { Plus, Trash2, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import Modal from "../components/ui/Modal";
import { Input, Button } from "../components/ui/FormField";
import { useAppStore } from "../store/useAppStore";
import type { TransactionType, TransactionCategory } from "../types";
import { toLocalISODate } from "../lib/dates";

const CATEGORIES: { key: TransactionCategory; label: string; icon: string }[] = [
  { key: "comida",           label: "Comida",          icon: "🍔" },
  { key: "transporte",       label: "Transporte",      icon: "🚌" },
  { key: "entretenimiento",  label: "Entretención",    icon: "🎮" },
  { key: "salud",            label: "Salud",           icon: "💊" },
  { key: "educacion",        label: "Educación",       icon: "📚" },
  { key: "vivienda",         label: "Vivienda",        icon: "🏠" },
  { key: "otro",             label: "Otro",            icon: "📦" },
];

function fmt(n: number) {
  return new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(n);
}

function NewTransactionModal({ onClose }: { onClose: () => void }) {
  const addTransaction = useAppStore((s) => s.addTransaction);
  const today = toLocalISODate(new Date());
  const [date, setDate] = useState(today);
  const [type, setType] = useState<TransactionType>("gasto");
  const [category, setCategory] = useState<TransactionCategory>("comida");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    addTransaction({ date, type, category, amount: Number(amount), description: description.trim() });
    onClose();
  }

  return (
    <Modal title="Nueva transacción" onClose={onClose} width={440}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", gap: 6 }}>
          {(["ingreso", "gasto"] as TransactionType[]).map((t) => (
            <button key={t} type="button" onClick={() => setType(t)}
              style={{ flex: 1, padding: "10px", fontSize: 12, fontWeight: 700, borderRadius: "var(--radius-md)",
                fontFamily: "inherit", cursor: "pointer", transition: "all 140ms",
                border: type === t ? `1px solid ${t === "ingreso" ? "#84cc16" : "#f87171"}` : "1px solid var(--border-2)",
                background: type === t ? `${t === "ingreso" ? "#84cc16" : "#f87171"}20` : "var(--surface-3)",
                color: type === t ? (t === "ingreso" ? "#84cc16" : "#f87171") : "var(--text-muted)" }}>
              {t === "ingreso" ? "↑ Ingreso" : "↓ Gasto"}
            </button>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Input label="Fecha" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          <Input label="Monto ($)" type="number" required min="1" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 6, fontWeight: 600 }}>Categoría</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5 }}>
            {CATEGORIES.map((c) => (
              <button key={c.key} type="button" onClick={() => setCategory(c.key)}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                  padding: "8px 4px", fontSize: 10, borderRadius: "var(--radius-sm)", fontFamily: "inherit",
                  cursor: "pointer", transition: "all 120ms",
                  border: category === c.key ? "1px solid var(--accent-dim)" : "1px solid var(--border-2)",
                  background: category === c.key ? "var(--accent-glow)" : "var(--surface-3)",
                  color: category === c.key ? "var(--accent)" : "var(--text-muted)" }}>
                <span style={{ fontSize: 16 }}>{c.icon}</span>{c.label}
              </button>
            ))}
          </div>
        </div>
        <Input label="Descripción (opcional)" placeholder="Ej: Almuerzo universidad" value={description} onChange={(e) => setDescription(e.target.value)} />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 4 }}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Agregar</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function PresupuestoPage() {
  const transactions = useAppStore((s) => s.transactions);
  const deleteTransaction = useAppStore((s) => s.deleteTransaction);
  const [showNew, setShowNew] = useState(false);
  const [filterMonth, setFilterMonth] = useState(new Date().toISOString().slice(0, 7));

  const filtered = transactions.filter((t) => t.date.startsWith(filterMonth));
  const ingresos = filtered.filter((t) => t.type === "ingreso").reduce((s, t) => s + t.amount, 0);
  const gastos   = filtered.filter((t) => t.type === "gasto").reduce((s, t) => s + t.amount, 0);
  const balance  = ingresos - gastos;

  const byCategory = CATEGORIES.map((c) => ({
    ...c,
    total: filtered.filter((t) => t.type === "gasto" && t.category === c.key).reduce((s, t) => s + t.amount, 0),
  })).filter((c) => c.total > 0).sort((a, b) => b.total - a.total);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", marginBottom: 4 }}>Presupuesto</h1>
          <p style={{ fontSize: 13, color: "var(--text-faint)" }}>Control de ingresos y gastos</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input type="month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}
            style={{ padding: "6px 10px", fontSize: 11, background: "var(--surface-3)", color: "var(--text)",
              border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", outline: "none", fontFamily: "inherit" }} />
          <button onClick={() => setShowNew(true)}
            style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700,
              padding: "8px 16px", borderRadius: "var(--radius-md)", fontFamily: "inherit",
              background: "var(--accent-glow)", color: "var(--accent)", border: "1px solid var(--accent-dim)", cursor: "pointer" }}>
            <Plus size={13} /> Agregar
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
        {[
          { label: "Ingresos", value: fmt(ingresos), color: "#84cc16", icon: <TrendingUp size={16} /> },
          { label: "Gastos",   value: fmt(gastos),   color: "#f87171", icon: <TrendingDown size={16} /> },
          { label: "Balance",  value: fmt(balance),  color: balance >= 0 ? "#84cc16" : "#f87171", icon: <Wallet size={16} /> },
        ].map((s) => (
          <div key={s.label} style={{ background: "var(--surface-2)", border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)", padding: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: s.color, marginBottom: 6 }}>
              {s.icon}<span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{s.label}</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {byCategory.length > 0 && (
        <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)", padding: "14px 16px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-faint)", marginBottom: 10, textTransform: "uppercase" }}>
            Gastos por categoría
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {byCategory.map((c) => (
              <div key={c.key}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 11 }}>
                  <span style={{ color: "var(--text)" }}>{c.icon} {c.label}</span>
                  <span style={{ color: "#f87171", fontWeight: 700 }}>{fmt(c.total)}</span>
                </div>
                <div style={{ height: 4, background: "var(--surface-4)", borderRadius: 9999 }}>
                  <div style={{ height: "100%", borderRadius: 9999, background: "#f87171",
                    width: `${gastos > 0 ? (c.total / gastos) * 100 : 0}%`, transition: "width 0.4s" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 0", color: "var(--text-faint)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Wallet size={32} style={{ opacity: 0.3 }} />
          <span style={{ fontSize: 14 }}>Sin transacciones este mes</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {filtered.sort((a, b) => b.date.localeCompare(a.date)).map((t) => {
            const cat = CATEGORIES.find((c) => c.key === t.category)!;
            return (
              <div key={t.id} style={{ display: "grid", gridTemplateColumns: "auto 1fr auto auto",
                alignItems: "center", gap: 12, background: "var(--surface-2)",
                border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "10px 14px" }}>
                <span style={{ fontSize: 20 }}>{cat.icon}</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text)" }}>
                    {t.description || cat.label}
                  </div>
                  <div style={{ fontSize: 10, color: "var(--text-faint)" }}>{t.date}</div>
                </div>
                <span style={{ fontSize: 13, fontWeight: 800, color: t.type === "ingreso" ? "#84cc16" : "#f87171" }}>
                  {t.type === "ingreso" ? "+" : "-"}{fmt(t.amount)}
                </span>
                <button onClick={() => deleteTransaction(t.id)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)",
                    display: "flex", padding: 4, transition: "color 120ms" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--red)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-faint)")}>
                  <Trash2 size={12} />
                </button>
              </div>
            );
          })}
        </div>
      )}
      {showNew && <NewTransactionModal onClose={() => setShowNew(false)} />}
    </div>
  );
}
