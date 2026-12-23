import { useEffect } from "react";
import { supabase } from "../lib/supabase";
import { ensureSessionStarted, useSession } from "../lib/session";

export function useAuth() {
  const user = useSession((s) => s.user);
  const loading = useSession((s) => s.loading);

  useEffect(() => {
    ensureSessionStarted();
  }, []);

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin + window.location.pathname },
    });
    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      // origin + pathname: funciona también si la app vive en una subcarpeta del servidor
      options: { redirectTo: window.location.origin + window.location.pathname },
    });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return { user, loading, signUp, signIn, signInWithGoogle, signOut };
}
