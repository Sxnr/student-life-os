import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** false si el build se hizo sin VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. */
export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

// Sin configuración se crea un cliente apuntando a un host inválido para que la
// app no se caiga al importar; App muestra un aviso en vez del login.
export const supabase = createClient(
  supabaseUrl || 'http://supabase-no-configurado.invalid',
  supabaseAnonKey || 'sin-configurar',
)
