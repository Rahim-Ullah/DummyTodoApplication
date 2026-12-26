import { createContext } from "react"
import type { AuthResponse, LoginPayLoad, RegisterPayLoad } from "../types/auth.types"

export type AuthUser = {
  username?: string
  email?: string
}

export type AuthContextValue = {
  user: AuthUser | null
  accountKey: string | null
  loading: boolean
  isAuth: boolean
  register: (data: RegisterPayLoad) => Promise<AuthResponse>
  login: (data: LoginPayLoad) => Promise<AuthResponse>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
