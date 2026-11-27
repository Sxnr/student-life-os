import { useState } from "react";
import { Calculator } from "lucide-react";
import type { SubjectGrades } from "../../types";
import { evaluatedWeight, projectedFinal, requiredGrade } from "../../lib/grades";

/** "¿Cuánto necesito?" y "¿y si saco…?" para un ramo. */
export default function GradeCalculator({ sg }: { sg: SubjectGrades }) {
  const [target, setTarget] = useState(sg.passingGrade);
  const [whatIf, setWhatIf] = useState("");

  const req = requiredGrade(sg, target);
  const remaining = Math.max(0, 100 - evaluatedWeight(sg.items));
  const whatIfNum = Number(whatIf.replace(",", "."));
  const validWhatIf = whatIf.trim() !== "" && whatIfNum >= 1 && whatIfNum <= sg.maxGrade;
  const projected = validWhatIf ? projectedFinal(sg.items, whatIfNum) : null;

  let message: React.ReactNode;
  let tone = "var(--text-muted)";
  switch (req.kind) {
    case "needed":
      tone = req.grade >= 6 ? "var(--amber)" : "var(--text)";
      message = (
        <>
          Necesitas un <Big color={tone}>{req.grade.toFixed(1)}</Big> de promedio en el {remaining}% que falta para
          llegar a {target.toFixed(1)}.
        </>
      );
      break;
    case "passed":
      tone = "var(--accent)";
      message = <>Ya alcanzas el {target.toFixed(1)} aunque saques la nota mínima en lo que queda. 🎉</>;
      break;
    case "impossible":
      tone = "var(--red)";
      message = (
        <>
          Con el {remaining}% que queda ya no alcanzas el {target.toFixed(1)}: lo máximo posible es un{" "}
          <Big color={tone}>{req.best.toFixed(1)}</Big>. Revisa si hay examen o recuperativa.
        </>
      );
      break;
    case "complete":
      tone = req.passed ? "var(--accent)" : "var(--red)";
      message = (
        <>
          Todo evaluado. Nota final: <Big color={tone}>{req.final.toFixed(1)}</Big>
        </>
      );
  }

  return (
    <div
      style={{
        margin: "8px 16px 12px",
        padding: "10px 12px",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-3)",
        border: "1px solid var(--border-2)",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <Calculator size={14} style={{ color: tone, marginTop: 2, flexShrink: 0 }} aria-hidden />
        <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5, textWrap: "pretty" }}>
          {message}
        </p>
      </div>

      {req.kind !== "complete" && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14, fontSize: 11, color: "var(--text-faint)" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            Meta
            <select
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
              style={fieldStyle}
            >
              {[sg.passingGrade, 5.0, 5.5, 6.0].filter((v, i, a) => a.indexOf(v) === i).map((v) => (
                <option key={v} value={v}>
                  {v.toFixed(1)}
                  {v === sg.passingGrade ? " (aprobar)" : ""}
                </option>
              ))}
            </select>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            ¿Y si saco
            <input
              inputMode="decimal"
              placeholder="5.0"
              value={whatIf}
              onChange={(e) => setWhatIf(e.target.value)}
              aria-label="Nota hipotética para lo que falta"
              style={{ ...fieldStyle, width: 52, textAlign: "center" }}
            />
            en lo que falta?
          </label>
          {projected !== null && (
            <span>
              Terminarías con{" "}
              <strong
                style={{
                  color: projected + 1e-9 >= sg.passingGrade ? "var(--accent)" : "var(--red)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {projected.toFixed(1)}
              </strong>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function Big({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <strong style={{ color, fontSize: 14, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{children}</strong>
  );
}

const fieldStyle: React.CSSProperties = {
  background: "var(--surface-2)",
  border: "1px solid var(--border-2)",
  borderRadius: "var(--radius-sm)",
  color: "var(--text)",
  fontSize: 11,
  padding: "3px 6px",
  fontFamily: "inherit",
};
