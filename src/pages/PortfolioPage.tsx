import { useState } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  Mail,
  MapPin,
  ExternalLink,
  Star,
  Sparkles,
  Loader2,
  X,
} from "lucide-react";
import Modal from "../components/ui/Modal";
import { Input, Button } from "../components/ui/FormField";
import { useAppStore } from "../store/useAppStore";
import { normalizeUrl } from "../lib/resources";
import type {
  SkillLevel,
  SkillCategory,
  ProjectStatus,
  PortfolioProject,
} from "../types";

// ─── Config ──────────────────────────────────────────────────────────
const SKILL_LEVELS: {
  value: SkillLevel;
  label: string;
  color: string;
  pct: number;
}[] = [
  { value: "beginner", label: "Beginner", color: "#94a3b8", pct: 25 },
  { value: "intermediate", label: "Intermediate", color: "#60a5fa", pct: 50 },
  { value: "advanced", label: "Advanced", color: "#a78bfa", pct: 75 },
  { value: "expert", label: "Expert", color: "#84cc16", pct: 100 },
];

const SKILL_CATEGORIES: {
  value: SkillCategory;
  label: string;
  emoji: string;
}[] = [
  { value: "frontend", label: "Frontend", emoji: "🖥️" },
  { value: "backend", label: "Backend", emoji: "⚙️" },
  { value: "devops", label: "DevOps", emoji: "🐳" },
  { value: "database", label: "Database", emoji: "🗄️" },
  { value: "tools", label: "Tools", emoji: "🔧" },
  { value: "other", label: "Other", emoji: "✦" },
];

const PROJECT_STATUS_CONFIG: Record<
  ProjectStatus,
  { label: string; color: string }
> = {
  active: { label: "Active", color: "#84cc16" },
  completed: { label: "Completed", color: "#60a5fa" },
  paused: { label: "Paused", color: "#94a3b8" },
};

// ─── Avatar con fallback ──────────────────────────────────────────────
function Avatar({
  photoUrl,
  name,
  size = 80,
}: {
  photoUrl: string;
  name: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  if (failed || !photoUrl)
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: "var(--accent-glow)",
          border: "2px solid var(--accent-dim)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: size * 0.35,
          fontWeight: 800,
          color: "var(--accent)",
          flexShrink: 0,
        }}
      >
        {initials}
      </div>
    );

  return (
    <img
      src={photoUrl}
      alt={name}
      width={size}
      height={size}
      onError={() => setFailed(true)}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        objectFit: "cover",
        border: "2px solid var(--border)",
        flexShrink: 0,
      }}
    />
  );
}

// ─── Modal editar perfil ──────────────────────────────────────────────
function EditProfileModal({ onClose }: { onClose: () => void }) {
  const portfolio = useAppStore((s) => s.portfolio);
  const updatePortfolio = useAppStore((s) => s.updatePortfolio);
  const [form, setForm] = useState({ ...portfolio });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updatePortfolio(form);
    onClose();
  }

  return (
    <Modal title="Editar perfil" onClose={onClose} width={480}>
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 12 }}
      >
        <Input
          label="Nombre completo"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />
        <Input
          label="Título"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
        />
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--text-faint)",
              marginBottom: 6,
            }}
          >
            Bio
          </div>
          <textarea
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            rows={3}
            style={{
              width: "100%",
              padding: "8px 10px",
              fontSize: 12,
              fontFamily: "inherit",
              background: "var(--surface-3)",
              color: "var(--text)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              resize: "vertical",
              outline: "none",
            }}
            onFocus={(e) =>
              (e.currentTarget.style.borderColor = "var(--accent-dim)")
            }
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = "var(--border)")
            }
          />
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
        >
          <Input
            label="Ubicación"
            value={form.location}
            onChange={(e) =>
              setForm((f) => ({ ...f, location: e.target.value }))
            }
          />
          <Input
            label="Email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
        >
          <Input
            label="GitHub URL"
            value={form.github}
            onChange={(e) => setForm((f) => ({ ...f, github: e.target.value }))}
          />
          <Input
            label="LinkedIn"
            value={form.linkedin}
            onChange={(e) =>
              setForm((f) => ({ ...f, linkedin: e.target.value }))
            }
          />
        </div>
        <Input
          label="URL foto de perfil"
          value={form.photoUrl}
          onChange={(e) => setForm((f) => ({ ...f, photoUrl: e.target.value }))}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            paddingTop: 4,
          }}
        >
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            Guardar
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Modal agregar skill ──────────────────────────────────────────────
function AddSkillModal({ onClose }: { onClose: () => void }) {
  const addSkill = useAppStore((s) => s.addSkill);
  const [name, setName] = useState("");
  const [level, setLevel] = useState<SkillLevel>("intermediate");
  const [category, setCategory] = useState<SkillCategory>("frontend");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    addSkill({ name: name.trim(), level, category });
    onClose();
  }

  return (
    <Modal title="Agregar skill" onClose={onClose} width={400}>
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 14 }}
      >
        <Input
          label="Nombre"
          required
          placeholder="Ej: Next.js"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--text-faint)",
              marginBottom: 6,
            }}
          >
            Nivel
          </div>
          <div style={{ display: "flex", gap: 5 }}>
            {SKILL_LEVELS.map((l) => (
              <button
                key={l.value}
                type="button"
                onClick={() => setLevel(l.value)}
                style={{
                  flex: 1,
                  fontSize: 10,
                  fontWeight: 600,
                  padding: "5px 8px",
                  borderRadius: "var(--radius-sm)",
                  fontFamily: "inherit",
                  cursor: "pointer",
                  transition: "all 120ms",
                  border:
                    level === l.value
                      ? `1px solid ${l.color}`
                      : "1px solid var(--border-2)",
                  background:
                    level === l.value ? `${l.color}18` : "transparent",
                  color: level === l.value ? l.color : "var(--text-faint)",
                }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--text-faint)",
              marginBottom: 6,
            }}
          >
            Categoría
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {SKILL_CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setCategory(c.value)}
                style={{
                  fontSize: 11,
                  padding: "3px 10px",
                  borderRadius: "var(--radius-sm)",
                  fontFamily: "inherit",
                  cursor: "pointer",
                  transition: "all 120ms",
                  border:
                    category === c.value
                      ? "1px solid var(--accent-dim)"
                      : "1px solid var(--border-2)",
                  background:
                    category === c.value ? "var(--accent-glow)" : "transparent",
                  color:
                    category === c.value
                      ? "var(--accent)"
                      : "var(--text-faint)",
                }}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            Agregar
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Modal agregar proyecto ───────────────────────────────────────────
function AddProjectModal({
  project,
  onClose,
}: {
  project?: PortfolioProject;
  onClose: () => void;
}) {
  const addPortfolioProject = useAppStore((s) => s.addPortfolioProject);
  const updatePortfolioProject = useAppStore((s) => s.updatePortfolioProject);

  const [form, setForm] = useState<Omit<PortfolioProject, "id">>({
    name: project?.name ?? "",
    description: project?.description ?? "",
    techStack: project?.techStack ?? [],
    githubUrl: project?.githubUrl ?? "",
    demoUrl: project?.demoUrl ?? "",
    featured: project?.featured ?? false,
    status: project?.status ?? "active",
    year: project?.year ?? String(new Date().getFullYear()),
  });
  const [techInput, setTechInput] = useState("");

  function addTech() {
    const t = techInput.trim();
    if (t && !form.techStack.includes(t)) {
      setForm((f) => ({ ...f, techStack: [...f.techStack, t] }));
      setTechInput("");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (project) {
      updatePortfolioProject(project.id, form);
    } else {
      addPortfolioProject(form);
    }
    onClose();
  }

  return (
    <Modal
      title={project ? "Editar proyecto" : "Nuevo proyecto"}
      onClose={onClose}
      width={500}
    >
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 12 }}
      >
        <Input
          label="Nombre"
          required
          placeholder="Ej: Student Life OS"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--text-faint)",
              marginBottom: 6,
            }}
          >
            Descripción
          </div>
          <textarea
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            rows={3}
            placeholder="Describe brevemente el proyecto…"
            style={{
              width: "100%",
              padding: "8px 10px",
              fontSize: 12,
              fontFamily: "inherit",
              background: "var(--surface-3)",
              color: "var(--text)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              resize: "vertical",
              outline: "none",
            }}
          />
        </div>

        {/* Tech stack */}
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--text-faint)",
              marginBottom: 6,
            }}
          >
            Tech Stack
          </div>
          <div
            style={{
              display: "flex",
              gap: 6,
              marginBottom: 8,
              flexWrap: "wrap",
            }}
          >
            {form.techStack.map((t) => (
              <span
                key={t}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 10,
                  padding: "2px 8px",
                  borderRadius: 9999,
                  background: "var(--surface-3)",
                  border: "1px solid var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                {t}
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      techStack: f.techStack.filter((x) => x !== t),
                    }))
                  }
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                    color: "var(--text-faint)",
                    display: "flex",
                  }}
                >
                  <X size={9} />
                </button>
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <input
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTech();
                }
              }}
              placeholder="Agrega tecnología y presiona Enter"
              style={{
                flex: 1,
                padding: "7px 10px",
                fontSize: 12,
                fontFamily: "inherit",
                background: "var(--surface-3)",
                color: "var(--text)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                outline: "none",
              }}
            />
            <button
              type="button"
              onClick={addTech}
              style={{
                padding: "7px 12px",
                fontSize: 11,
                borderRadius: "var(--radius-md)",
                background: "var(--surface-3)",
                border: "1px solid var(--border)",
                color: "var(--text-faint)",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              + Add
            </button>
          </div>
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
        >
          <Input
            label="GitHub URL"
            placeholder="https://github.com/…"
            value={form.githubUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, githubUrl: e.target.value }))
            }
          />
          <Input
            label="Demo URL"
            placeholder="https://…"
            value={form.demoUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, demoUrl: e.target.value }))
            }
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr auto",
            gap: 10,
            alignItems: "end",
          }}
        >
          <Input
            label="Año"
            placeholder="2026"
            value={form.year}
            onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
          />
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "var(--text-faint)",
                marginBottom: 6,
              }}
            >
              Estado
            </div>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  status: e.target.value as ProjectStatus,
                }))
              }
              style={{
                width: "100%",
                padding: "7px 10px",
                fontSize: 12,
                background: "var(--surface-3)",
                color: "var(--text)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                fontFamily: "inherit",
                cursor: "pointer",
                outline: "none",
              }}
            >
              {(Object.keys(PROJECT_STATUS_CONFIG) as ProjectStatus[]).map(
                (s) => (
                  <option key={s} value={s}>
                    {PROJECT_STATUS_CONFIG[s].label}
                  </option>
                ),
              )}
            </select>
          </div>
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, featured: !f.featured }))}
            style={{
              padding: "7px 12px",
              fontSize: 11,
              borderRadius: "var(--radius-md)",
              fontFamily: "inherit",
              cursor: "pointer",
              transition: "all 120ms",
              border: form.featured
                ? "1px solid #fbbf24"
                : "1px solid var(--border)",
              background: form.featured
                ? "rgba(251,191,36,0.1)"
                : "transparent",
              color: form.featured ? "#fbbf24" : "var(--text-faint)",
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <Star size={12} fill={form.featured ? "#fbbf24" : "none"} />{" "}
            Featured
          </button>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            paddingTop: 4,
          }}
        >
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            {project ? "Guardar cambios" : "Agregar proyecto"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Modal generar bio con IA ─────────────────────────────────────────
function AIBioModal({ onClose }: { onClose: () => void }) {
  const portfolio = useAppStore((s) => s.portfolio);
  const skills = useAppStore((s) => s.skills);
  const portfolioProjects = useAppStore((s) => s.portfolioProjects);
  const updatePortfolio = useAppStore((s) => s.updatePortfolio);

  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  async function generate() {
    if (!apiKey.trim()) return;
    setLoading(true);
    setError("");
    try {
      const skillsText = skills.map((s) => `${s.name} (${s.level})`).join(", ");
      const projectsText = portfolioProjects.map((p) => p.name).join(", ");

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "Eres un redactor de perfiles profesionales. Genera una bio profesional concisa (2-3 oraciones, máximo 300 caracteres) en inglés, sin signos de apertura (¡, ¿), directa y auténtica. Responde SOLO con el texto de la bio, sin comillas ni explicaciones.",
            },
            {
              role: "user",
              content: `Nombre: ${portfolio.name}\nTítulo: ${portfolio.title}\nSkills: ${skillsText}\nProyectos: ${projectsText}\nUbicación: ${portfolio.location}`,
            },
          ],
          temperature: 0.7,
          max_tokens: 200,
        }),
      });
      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.error?.message ?? "Error API");
      }
      const data = await res.json();
      setPreview(data.choices[0].message.content.trim());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  function handleApply() {
    updatePortfolio({ bio: preview });
    onClose();
  }

  return (
    <Modal title="✦ Generar bio con IA" onClose={onClose} width={440}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Input
          label="OpenAI API Key"
          type="password"
          placeholder="sk-..."
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          hint="No se guarda. Solo se usa para esta petición."
        />

        {error && (
          <div
            style={{
              padding: "8px 12px",
              background: "rgba(248,113,113,0.1)",
              border: "1px solid rgba(248,113,113,0.3)",
              borderRadius: "var(--radius-sm)",
              fontSize: 11,
              color: "var(--red)",
            }}
          >
            {error}
          </div>
        )}

        {!preview ? (
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              onClick={generate}
              disabled={!apiKey.trim() || loading}
            >
              {loading ? (
                <>
                  <Loader2
                    size={12}
                    style={{ animation: "spin 1s linear infinite" }}
                  />{" "}
                  Generando…
                </>
              ) : (
                "✦ Generar bio"
              )}
            </Button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              style={{
                background: "var(--surface-3)",
                border: "1px solid var(--accent-dim)",
                borderRadius: "var(--radius-md)",
                padding: "12px 14px",
                fontSize: 13,
                color: "var(--text)",
                lineHeight: 1.7,
                fontStyle: "italic",
              }}
            >
              "{preview}"
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <button
                onClick={() => {
                  setPreview("");
                  setError("");
                }}
                style={{
                  fontSize: 11,
                  color: "var(--text-faint)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                ← Regenerar
              </button>
              <div style={{ display: "flex", gap: 8 }}>
                <Button variant="ghost" onClick={onClose}>
                  Cancelar
                </Button>
                <Button variant="primary" onClick={handleApply}>
                  Usar esta bio
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </Modal>
  );
}

// ─── Sección Skills ───────────────────────────────────────────────────
function SkillsSection() {
  const skills = useAppStore((s) => s.skills);
  const deleteSkill = useAppStore((s) => s.deleteSkill);
  const [showAdd, setShowAdd] = useState(false);

  const byCategory = SKILL_CATEGORIES.map((cat) => ({
    ...cat,
    skills: skills.filter((s) => s.category === cat.value),
  })).filter((cat) => cat.skills.length > 0);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <h2 style={{ fontSize: 15, fontWeight: 800, color: "var(--text)" }}>
          Skills
        </h2>
        <button
          onClick={() => setShowAdd(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11,
            padding: "4px 10px",
            borderRadius: "var(--radius-sm)",
            fontFamily: "inherit",
            background: "var(--surface-3)",
            border: "1px solid var(--border-2)",
            color: "var(--text-faint)",
            cursor: "pointer",
          }}
        >
          <Plus size={11} /> Agregar
        </button>
      </div>

      {skills.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "24px 0",
            fontSize: 12,
            color: "var(--text-faint)",
          }}
        >
          Sin skills registradas.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {byCategory.map((cat) => (
            <div key={cat.value}>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "var(--text-faint)",
                  marginBottom: 8,
                }}
              >
                {cat.emoji} {cat.label}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {cat.skills.map((skill) => {
                  const lvl = SKILL_LEVELS.find(
                    (l) => l.value === skill.level,
                  )!;
                  return (
                    <div
                      key={skill.id}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "140px 1fr auto auto",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          color: "var(--text)",
                          fontWeight: 500,
                        }}
                      >
                        {skill.name}
                      </span>
                      <div
                        style={{
                          height: 5,
                          background: "var(--surface-4)",
                          borderRadius: 9999,
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            borderRadius: 9999,
                            width: `${lvl.pct}%`,
                            background: lvl.color,
                            transition: "width 0.5s ease",
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontSize: 9,
                          fontWeight: 700,
                          color: lvl.color,
                          minWidth: 70,
                          textAlign: "right",
                        }}
                      >
                        {lvl.label}
                      </span>
                      <button
                        onClick={() => deleteSkill(skill.id)}
                        style={{
                          padding: 3,
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "var(--text-faint)",
                          display: "flex",
                          transition: "color 120ms",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.color = "var(--red)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.color = "var(--text-faint)")
                        }
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && <AddSkillModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}

// ─── Sección Proyectos ────────────────────────────────────────────────
function ProjectsSection() {
  const portfolioProjects = useAppStore((s) => s.portfolioProjects);
  const deletePortfolioProject = useAppStore((s) => s.deletePortfolioProject);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<PortfolioProject | null>(null);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <h2 style={{ fontSize: 15, fontWeight: 800, color: "var(--text)" }}>
          Proyectos
        </h2>
        <button
          onClick={() => setShowAdd(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11,
            padding: "4px 10px",
            borderRadius: "var(--radius-sm)",
            fontFamily: "inherit",
            background: "var(--surface-3)",
            border: "1px solid var(--border-2)",
            color: "var(--text-faint)",
            cursor: "pointer",
          }}
        >
          <Plus size={11} /> Agregar
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {portfolioProjects.map((p) => {
          const sc = PROJECT_STATUS_CONFIG[p.status];
          return (
            <div
              key={p.id}
              style={{
                background: "var(--surface-2)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                padding: "14px 16px",
                borderLeft: p.featured
                  ? "3px solid #fbbf24"
                  : "1px solid var(--border)",
                transition: "background 120ms",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--surface-3)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "var(--surface-2)")
              }
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 12,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "var(--text)",
                      }}
                    >
                      {p.name}
                    </span>
                    {p.featured && (
                      <Star size={11} fill="#fbbf24" color="#fbbf24" />
                    )}
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 700,
                        padding: "1px 7px",
                        borderRadius: 9999,
                        background: `${sc.color}18`,
                        color: sc.color,
                      }}
                    >
                      {sc.label}
                    </span>
                    <span style={{ fontSize: 10, color: "var(--text-faint)" }}>
                      {p.year}
                    </span>
                  </div>
                  <p
                    style={{
                      fontSize: 12,
                      color: "var(--text-muted)",
                      marginBottom: 8,
                      lineHeight: 1.5,
                    }}
                  >
                    {p.description}
                  </p>
                  <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                    {p.techStack.map((t) => (
                      <span
                        key={t}
                        style={{
                          fontSize: 10,
                          padding: "2px 8px",
                          borderRadius: 9999,
                          background: "var(--surface-4)",
                          color: "var(--text-faint)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                  {p.githubUrl && (
                    <a
                      href={normalizeUrl(p.githubUrl) ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: 5,
                        display: "flex",
                        color: "var(--text-faint)",
                        transition: "color 120ms",
                        textDecoration: "none",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.color = "var(--text)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.color = "var(--text-faint)")
                      }
                    ></a>
                  )}
                  {p.demoUrl && (
                    <a
                      href={normalizeUrl(p.demoUrl) ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: 5,
                        display: "flex",
                        color: "var(--text-faint)",
                        transition: "color 120ms",
                        textDecoration: "none",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.color = "var(--accent)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.color = "var(--text-faint)")
                      }
                    >
                      <ExternalLink size={13} />
                    </a>
                  )}
                  <button
                    onClick={() => setEditing(p)}
                    style={{
                      padding: 5,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--text-faint)",
                      display: "flex",
                      transition: "color 120ms",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "var(--accent)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--text-faint)")
                    }
                  >
                    <Edit2 size={12} />
                  </button>
                  <button
                    onClick={() => deletePortfolioProject(p.id)}
                    style={{
                      padding: 5,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--text-faint)",
                      display: "flex",
                      transition: "color 120ms",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "var(--red)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--text-faint)")
                    }
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {portfolioProjects.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "24px 0",
              fontSize: 12,
              color: "var(--text-faint)",
            }}
          >
            Sin proyectos.
          </div>
        )}
      </div>

      {showAdd && <AddProjectModal onClose={() => setShowAdd(false)} />}
      {editing && (
        <AddProjectModal project={editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

// ─── Sección Educación ────────────────────────────────────────────────
function EducationSection() {
  const education = useAppStore((s) => s.education);
  const addEducation = useAppStore((s) => s.addEducation);
  const deleteEducation = useAppStore((s) => s.deleteEducation);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    institution: "",
    degree: "",
    field: "",
    startYear: "",
    endYear: "",
    current: false,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.institution.trim()) return;
    addEducation(form);
    setShowAdd(false);
    setForm({
      institution: "",
      degree: "",
      field: "",
      startYear: "",
      endYear: "",
      current: false,
    });
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <h2 style={{ fontSize: 15, fontWeight: 800, color: "var(--text)" }}>
          Educación
        </h2>
        <button
          onClick={() => setShowAdd((s) => !s)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11,
            padding: "4px 10px",
            borderRadius: "var(--radius-sm)",
            fontFamily: "inherit",
            background: "var(--surface-3)",
            border: "1px solid var(--border-2)",
            color: "var(--text-faint)",
            cursor: "pointer",
          }}
        >
          <Plus size={11} /> Agregar
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {education.map((e) => (
          <div
            key={e.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              padding: "12px 14px",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "var(--radius-sm)",
                background: "var(--accent-glow)",
                border: "1px solid var(--accent-dim)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                flexShrink: 0,
              }}
            >
              🎓
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}
              >
                {e.degree} — {e.field}
              </div>
              <div style={{ fontSize: 11, color: "var(--text-faint)" }}>
                {e.institution} · {e.startYear} –{" "}
                {e.current ? "Presente" : e.endYear}
              </div>
            </div>
            {e.current && (
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 9999,
                  background: "var(--accent-glow)",
                  color: "var(--accent)",
                  border: "1px solid var(--accent-dim)",
                }}
              >
                En curso
              </span>
            )}
            <button
              onClick={() => deleteEducation(e.id)}
              style={{
                padding: 4,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-faint)",
                display: "flex",
                transition: "color 120ms",
              }}
              onMouseEnter={(ev) =>
                (ev.currentTarget.style.color = "var(--red)")
              }
              onMouseLeave={(ev) =>
                (ev.currentTarget.style.color = "var(--text-faint)")
              }
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>

      {showAdd && (
        <Modal
          title="Agregar educación"
          onClose={() => setShowAdd(false)}
          width={440}
        >
          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <Input
              label="Institución"
              required
              placeholder="Ej: Universidad de Chile"
              value={form.institution}
              onChange={(e) =>
                setForm((f) => ({ ...f, institution: e.target.value }))
              }
            />
            <Input
              label="Carrera / Título"
              placeholder="Ej: Ingeniería Civil"
              value={form.degree}
              onChange={(e) =>
                setForm((f) => ({ ...f, degree: e.target.value }))
              }
            />
            <Input
              label="Especialidad / Campo"
              placeholder="Ej: Informática e Computación"
              value={form.field}
              onChange={(e) =>
                setForm((f) => ({ ...f, field: e.target.value }))
              }
            />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              <Input
                label="Año inicio"
                placeholder="2023"
                value={form.startYear}
                onChange={(e) =>
                  setForm((f) => ({ ...f, startYear: e.target.value }))
                }
              />
              <Input
                label="Año término"
                placeholder="2028"
                value={form.endYear}
                onChange={(e) =>
                  setForm((f) => ({ ...f, endYear: e.target.value }))
                }
                disabled={form.current}
              />
            </div>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                cursor: "pointer",
                fontSize: 12,
                color: "var(--text-muted)",
              }}
            >
              <input
                type="checkbox"
                checked={form.current}
                onChange={(e) =>
                  setForm((f) => ({ ...f, current: e.target.checked }))
                }
                style={{ accentColor: "var(--accent)" }}
              />
              Actualmente cursando
            </label>
            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}
            >
              <Button
                variant="ghost"
                type="button"
                onClick={() => setShowAdd(false)}
              >
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                Agregar
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ─── Página principal ─────────────────────────────────────────────────
export default function PortfolioPage() {
  const portfolio = useAppStore((s) => s.portfolio);
  const [showEdit, setShowEdit] = useState(false);
  const [showAIBio, setShowAIBio] = useState(false);

  // ── Empty state ──────────────────────────────────────────────────────
  if (!portfolio.name.trim()) {
    return (
      <>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "60vh",
            gap: 16,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 42, opacity: 0.2 }}>💼</div>
          <div>
            <h2
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: "var(--text)",
                marginBottom: 6,
              }}
            >
              Tu portfolio está vacío
            </h2>
            <p
              style={{
                fontSize: 12,
                color: "var(--text-faint)",
                maxWidth: "36ch",
                lineHeight: 1.6,
              }}
            >
              Configura tu perfil profesional: nombre, título, skills,
              proyectos y educación.
            </p>
          </div>
          <button
            onClick={() => setShowEdit(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              padding: "9px 18px",
              borderRadius: "var(--radius-md)",
              fontFamily: "inherit",
              background: "var(--accent-glow)",
              color: "var(--accent)",
              border: "1px solid var(--accent-dim)",
              cursor: "pointer",
            }}
          >
            + Configurar perfil
          </button>
        </div>

        {showEdit && <EditProfileModal onClose={() => setShowEdit(false)} />}
      </>
    );
  }

  // ── Vista normal ─────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* ── Header / Perfil ── */}
      <div
        style={{
          background: "var(--surface-2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xl)",
          padding: "24px",
          position: "relative",
        }}
      >
        {/* Botones acción */}
        <div
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            display: "flex",
            gap: 8,
          }}
        >
          <button
            onClick={() => setShowAIBio(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              fontWeight: 600,
              padding: "5px 10px",
              borderRadius: "var(--radius-sm)",
              fontFamily: "inherit",
              background: "var(--surface-3)",
              border: "1px solid var(--border-2)",
              color: "var(--text-faint)",
              cursor: "pointer",
            }}
          >
            <Sparkles size={10} /> Bio IA
          </button>
          <button
            onClick={() => setShowEdit(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              fontWeight: 600,
              padding: "5px 10px",
              borderRadius: "var(--radius-sm)",
              fontFamily: "inherit",
              background: "var(--surface-3)",
              border: "1px solid var(--border-2)",
              color: "var(--text-faint)",
              cursor: "pointer",
            }}
          >
            <Edit2 size={10} /> Editar
          </button>
        </div>

        {/* Info principal */}
        <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
          <Avatar photoUrl={portfolio.photoUrl} name={portfolio.name} size={72} />
          <div style={{ flex: 1 }}>
            <h1
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: "var(--text)",
                marginBottom: 3,
              }}
            >
              {portfolio.name}
            </h1>
            <div
              style={{
                fontSize: 12,
                color: "var(--accent)",
                fontWeight: 600,
                marginBottom: 8,
              }}
            >
              {portfolio.title}
            </div>
            <p
              style={{
                fontSize: 12,
                color: "var(--text-muted)",
                lineHeight: 1.6,
                marginBottom: 12,
                maxWidth: "60ch",
              }}
            >
              {portfolio.bio}
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {portfolio.location && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: 11,
                    color: "var(--text-faint)",
                  }}
                >
                  <MapPin size={11} /> {portfolio.location}
                </div>
              )}
              {portfolio.email && (
                <a
                  href={`mailto:${portfolio.email}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: 11,
                    color: "var(--text-faint)",
                    textDecoration: "none",
                    transition: "color 120ms",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "var(--accent)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "var(--text-faint)")
                  }
                >
                  <Mail size={11} /> {portfolio.email}
                </a>
              )}
              {portfolio.github && (
                <a
                  href={normalizeUrl(portfolio.github) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: 11,
                    color: "var(--text-faint)",
                    textDecoration: "none",
                    transition: "color 120ms",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "var(--text)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "var(--text-faint)")
                  }
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Grid de contenido ── */}
      <div
        className="stack-mobile"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1.6fr",
          gap: 20,
          alignItems: "start",
        }}
      >
        {/* Columna izquierda */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)",
              padding: "18px",
            }}
          >
            <SkillsSection />
          </div>
          <div
            style={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)",
              padding: "18px",
            }}
          >
            <EducationSection />
          </div>
        </div>

        {/* Columna derecha */}
        <div
          style={{
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)",
            padding: "18px",
          }}
        >
          <ProjectsSection />
        </div>
      </div>

      {showEdit && <EditProfileModal onClose={() => setShowEdit(false)} />}
      {showAIBio && <AIBioModal onClose={() => setShowAIBio(false)} />}
    </div>
  );
}