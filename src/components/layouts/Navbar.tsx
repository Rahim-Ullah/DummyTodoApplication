import { GalleryVerticalEnd } from 'lucide-react'
import { ModeToggle } from "./mode-toggle"
import { Button } from '../ui/button'
import { useAuth } from '../../hooks/useAuth'
import { useState } from 'react'

const Navbar = () => {
  const { user, logout } = useAuth()
  const [logoutError, setLogoutError] = useState("")
  const userLabel = user?.username || user?.email

  return (
    <header className="flex h-16 w-full items-center justify-between border-b bg-background px-5">
      <h1 className="flex items-center gap-2 px-2 text-xl font-bold">
        <GalleryVerticalEnd className="size-6" aria-hidden="true" />
        TodoForge
      </h1>
      <div className="flex items-center">
        <ModeToggle />
        <Button
          onClick={() => {
            setLogoutError("")
            void logout().catch((error: unknown) => {
              setLogoutError(error instanceof Error ? error.message : "Could not sign out.")
            })
          }}
          variant="destructive"
          size="lg"
          className="ml-4"
        >
          Sign out{userLabel ? ` ${userLabel}` : ""}
        </Button>
      </div>
      {logoutError && <p role="alert" className="text-sm text-destructive">{logoutError}</p>}
    </header>
  )
}

export default Navbar