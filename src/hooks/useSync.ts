import { useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/useAppStore'

export function useSync() {
  const setUserId  = useAppStore(s => s.setUserId)
  const initFromDB = useAppStore(s => s.initFromDB)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserId(session.user.id)
        initFromDB()
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUserId(session.user.id)
        initFromDB()
      } else {
        setUserId(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])
}