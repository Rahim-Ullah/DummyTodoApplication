import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import type { User } from "@supabase/supabase-js"
import { getSupabaseClient } from "../lib/supabase"
import type { AuthResult, LoginPayLoad, RegisterPayLoad } from "../types/auth.types"
import type { AuthContextValue, AuthUser } from "./auth-context"
import { AuthContext } from "./auth-context"

function toAuthUser(user: User | null): AuthUser | null {
  if (!user) return null
  const username = user.user_metadata.username

  return {
    id: user.id,
    email: user.email,
    username: typeof username === "string" ? username : undefined,
  }
}

type Props = {
  children: ReactNode
}

export function AuthProvider({ children }: Props) {
  const hasSupabaseConfig = Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY,
  )
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(hasSupabaseConfig)
  const [initialized, setInitialized] = useState(!hasSupabaseConfig)
  const [initializationError, setInitializationError] = useState(
    hasSupabaseConfig ? "" : "Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect TodoForge.",
  )

  useEffect(() => {
    if (!hasSupabaseConfig) return

    let active = true

    try {
      const supabase = getSupabaseClient()
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return
        setUser(toAuthUser(session?.user ?? null))
        setInitializationError("")
        setInitialized(true)
        setLoading(false)
      })

      void supabase.auth.getSession()
        .then(({ data, error }) => {
          if (!active) return
          if (error) throw error
          setUser(toAuthUser(data.session?.user ?? null))
          setInitializationError("")
        })
        .catch((error: unknown) => {
          if (active) {
            setInitializationError(error instanceof Error ? error.message : "Could not restore your session.")
          }
        })
        .finally(() => {
          if (active) {
            setInitialized(true)
            setLoading(false)
          }
        })

      return () => {
        active = false
        subscription.unsubscribe()
      }
    } catch (error) {
      queueMicrotask(() => {
        if (active) {
          setInitializationError(error instanceof Error ? error.message : "Could not connect to Supabase.")
          setInitialized(true)
          setLoading(false)
        }
      })
      return () => {
        active = false
      }
    }
  }, [hasSupabaseConfig])

  const register = useCallback(async (data: RegisterPayLoad): Promise<AuthResult> => {
    setLoading(true)
    try {
      const { data: result, error } = await getSupabaseClient().auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: { username: data.username },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })
      if (error) throw error

      if (result.user?.identities?.length === 0) {
        return {
          message: "An account with this email already exists. Sign in with your password instead.",
        }
      }

      return {
        message: result.session
          ? "Account created. You can now sign in."
          : "Account created. Check your email to confirm it, then sign in.",
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (data: LoginPayLoad): Promise<AuthResult> => {
    setLoading(true)
    try {
      const { error } = await getSupabaseClient().auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })
      if (error) throw error
      return { message: "Signed in successfully." }
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    const { error } = await getSupabaseClient().auth.signOut({ scope: "global" })
    if (error) throw error
  }, [])

  const accountKey = user?.id ?? null
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accountKey,
      loading,
      initialized,
      initializationError,
      isAuth: Boolean(user),
      register,
      login,
      logout,
    }),
    [user, accountKey, loading, initialized, initializationError, register, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
