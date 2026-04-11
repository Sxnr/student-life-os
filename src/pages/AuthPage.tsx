import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export default function AuthPage() {
  const { signIn, signUp, signInWithGoogle } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    if (mode === 'login') {
      const { error } = await signIn(email, password)
      if (error) setError(error.message)
    } else {
      const { error } = await signUp(email, password)
      if (error) setError(error.message)
      else setSuccess('Revisa tu email para confirmar tu cuenta.')
    }

    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 400,
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        padding: '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
      }}>
        {/* Logo / Título */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 28, marginBottom: 4 }}>🎓</div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>
            Student Life OS
          </h1>
          <p style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 4 }}>
            {mode === 'login' ? 'Inicia sesión en tu cuenta' : 'Crea tu cuenta gratis'}
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', background: 'var(--surface-3)', borderRadius: 'var(--radius-md)', padding: 3, gap: 3 }}>
          {(['login', 'register'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(''); setSuccess('') }} style={{
              flex: 1, fontSize: 12, fontWeight: 600, padding: '6px 0',
              borderRadius: 'var(--radius-sm)', fontFamily: 'inherit',
              border: 'none', cursor: 'pointer', transition: 'all 120ms',
              background: mode === m ? 'var(--surface-2)' : 'transparent',
              color: mode === m ? 'var(--text)' : 'var(--text-faint)',
              boxShadow: mode === m ? 'var(--shadow-sm)' : 'none',
            }}>
              {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
            </button>
          ))}
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-faint)' }}>Email</label>
            <input
              type="email" required value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="tu@email.com"
              style={{
                padding: '9px 12px', fontSize: 13, borderRadius: 'var(--radius-md)',
                background: 'var(--surface-3)', color: 'var(--text)',
                border: '1px solid var(--border)', outline: 'none', fontFamily: 'inherit',
              }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-faint)' }}>Contraseña</label>
            <input
              type="password" required value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="mínimo 6 caracteres"
              style={{
                padding: '9px 12px', fontSize: 13, borderRadius: 'var(--radius-md)',
                background: 'var(--surface-3)', color: 'var(--text)',
                border: '1px solid var(--border)', outline: 'none', fontFamily: 'inherit',
              }}
            />
          </div>

          {error && (
            <div style={{ padding: '8px 12px', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius-sm)', fontSize: 11, color: 'var(--red)' }}>
              {error}
            </div>
          )}
          {success && (
            <div style={{ padding: '8px 12px', background: 'rgba(132,204,22,0.1)', border: '1px solid rgba(132,204,22,0.3)', borderRadius: 'var(--radius-sm)', fontSize: 11, color: '#84cc16' }}>
              {success}
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            padding: '10px', fontSize: 13, fontWeight: 700,
            borderRadius: 'var(--radius-md)', fontFamily: 'inherit',
            border: '1px solid var(--accent-dim)',
            background: 'var(--accent-glow)', color: 'var(--accent)',
            cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
          }}>
            {loading ? 'Cargando...' : mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>o continúa con</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        </div>

        {/* Google */}
        <button onClick={signInWithGoogle} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          padding: '9px 12px', fontSize: 12, fontWeight: 600,
          borderRadius: 'var(--radius-md)', fontFamily: 'inherit',
          border: '1px solid var(--border)', background: 'var(--surface-3)',
          color: 'var(--text-muted)', cursor: 'pointer',
        }}>
          <svg width="15" height="15" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Google
        </button>
      </div>
    </div>
  )
}