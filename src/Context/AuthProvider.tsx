import { useCallback, useMemo, useState, type ReactNode } from "react"
import { loginUser, registerUser } from "../apis/auth"
import type { AuthContextValue, AuthUser } from "./auth-context"
import { AuthContext } from "./auth-context"
import type { AuthResponse, LoginPayLoad, RegisterPayLoad } from "../types/auth.types"

const TOKEN_KEY = "token"
const ACCOUNT_KEY = "todoforge.account-key"

async function createAccountKey(email: string) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("This browser cannot securely set up local todo storage.")
  }

  const normalizedEmail = email.trim().toLowerCase()
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(normalizedEmail),
  )
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")
}

type Props = {
  children: ReactNode
}

export function AuthProvider({ children }: Props) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [accountKey, setAccountKey] = useState<string | null>(() => localStorage.getItem(ACCOUNT_KEY))
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(false)

  const register = useCallback(async (data: RegisterPayLoad): Promise<AuthResponse> => {
    setLoading(true)
    try {
      const response = await registerUser(data)
      if (!response.success) {
        throw new Error(response.message || "Could not create your account.")
      }
      return response
    } finally {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (data: LoginPayLoad): Promise<AuthResponse> => {
    setLoading(true)
    try {
      const response = await loginUser(data)
      const accessToken = response.data?.accessToken

      if (!response.success) {
        throw new Error(response.message || "Could not sign in.")
      }
      if (!accessToken) {
        throw new Error("The API did not return an access token.")
      }

      const accountKey = await createAccountKey(response.data?.user?.email ?? data.email)
      localStorage.setItem(ACCOUNT_KEY, accountKey)
      localStorage.setItem(TOKEN_KEY, accessToken)
      setToken(accessToken)
      setAccountKey(accountKey)
      setUser(response.data?.user ?? null)
      return response
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(ACCOUNT_KEY)
    setToken(null)
    setAccountKey(null)
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, accountKey, loading, isAuth: Boolean(token), register, login, logout }),
    [user, accountKey, loading, token, register, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
