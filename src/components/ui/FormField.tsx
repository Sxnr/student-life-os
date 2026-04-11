interface FieldProps {
  label: string
  required?: boolean
  children: React.ReactNode
  hint?: string
}

export function Field({ label, required, children, hint }: FieldProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
        {label} {required && <span style={{ color: 'var(--red)' }}>*</span>}
      </label>
      {children}
      {hint && <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>{hint}</span>}
    </div>
  )
}

const inputBase: React.CSSProperties = {
  width: '100%',
  background: 'var(--surface-3)',
  border: '1px solid var(--border-2)',
  borderRadius: 'var(--radius-md)',
  padding: '8px 12px',
  fontSize: 13,
  color: 'var(--text)',
  outline: 'none',
  fontFamily: 'inherit',
  transition: 'border-color 120ms',
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
}

export function Input({ label, hint, required, ...props }: InputProps) {
  return (
    <Field label={label} required={required} hint={hint}>
      <input
        {...props}
        required={required}
        style={inputBase}
        onFocus={e  => (e.target.style.borderColor = 'var(--accent-dim)')}
        onBlur={e   => (e.target.style.borderColor = 'var(--border-2)')}
      />
    </Field>
  )
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: { value: string; label: string }[]
  hint?: string
}

export function Select({ label, options, hint, required, ...props }: SelectProps) {
  return (
    <Field label={label} required={required} hint={hint}>
      <select
        {...props}
        required={required}
        style={{ ...inputBase, cursor: 'pointer' }}
        onFocus={e  => (e.target.style.borderColor = 'var(--accent-dim)')}
        onBlur={e   => (e.target.style.borderColor = 'var(--border-2)')}
      >
        {options.map(o => (
          <option key={o.value} value={o.value} style={{ background: 'var(--surface-3)' }}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger'
  children: React.ReactNode
}

export function Button({ variant = 'primary', children, style, ...props }: ButtonProps) {
  const styles: Record<string, React.CSSProperties> = {
    primary: {
      background: 'var(--accent)', color: '#000',
      border: 'none', fontWeight: 700,
    },
    ghost: {
      background: 'transparent', color: 'var(--text-muted)',
      border: '1px solid var(--border-2)',
    },
    danger: {
      background: 'rgba(248,113,113,0.12)', color: 'var(--red)',
      border: '1px solid rgba(248,113,113,0.2)',
    },
  }

  return (
    <button
      {...props}
      style={{
        padding: '8px 16px',
        borderRadius: 'var(--radius-md)',
        fontSize: 13,
        fontWeight: 600,
        cursor: 'pointer',
        fontFamily: 'inherit',
        transition: 'opacity 120ms',
        ...styles[variant],
        ...style,
      }}
      onMouseEnter={e => (e.currentTarget.style.opacity = '0.82')}
      onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
    >
      {children}
    </button>
  )
}