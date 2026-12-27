import { createContext } from "react"
import type { AuthResult, LoginPayLoad, RegisterPayLoad } from "../types/auth.types"

export type AuthUser = {
  id: string
  username?: string
  email?: string
}

export type AuthContextValue = {
  user: AuthUser | null
  accountKey: string | null
  loading: boolean
  initialized: boolean
  initializationError: string
  isAuth: boolean
  register: (data: RegisterPayLoad) => Promise<AuthResult>
  login: (data: LoginPayLoad) => Promise<AuthResult>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
