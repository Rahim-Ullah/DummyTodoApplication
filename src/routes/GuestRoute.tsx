import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"

type Props = {
  children: ReactNode
}

export default function GuestRoute({ children }: Props) {
  const { isAuth, initialized } = useAuth()

  if (!initialized) {
    return <main className="p-8 text-center" role="status">Checking your session...</main>
  }

  if (isAuth) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
