import type { ReactNode } from "react"
import { Link, Navigate } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"
import { Button } from "../components/ui/button"

type Props = {
  children: ReactNode
}

export default function ProtectedRoute({ children }: Props) {
  const { isAuth, initialized, initializationError } = useAuth()
  if (!initialized) {
    return <main className="p-8 text-center" role="status">Restoring your session...</main>
  }
  if (initializationError) {
    return (
      <main className="mx-auto flex min-h-svh max-w-xl flex-col items-center justify-center gap-4 p-6 text-center">
        <p role="alert" className="text-sm text-destructive">{initializationError}</p>
        <Button asChild variant="outline"><Link to="/login">Go to login</Link></Button>
      </main>
    )
  }
  if (!isAuth) {
    return <Navigate to="/login" replace />
  }
  return children
}