import { useState } from "react"
import { GalleryVerticalEnd, LoaderCircle, LogOut } from "lucide-react"
import { Link } from "react-router-dom"
import { useAuth } from "../../hooks/useAuth"
import { Button } from "../ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog"
import { ModeToggle } from "./mode-toggle"

const Navbar = () => {
  const { user, logout } = useAuth()
  const [logoutError, setLogoutError] = useState("")
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isSignOutOpen, setIsSignOutOpen] = useState(false)
  const userLabel = user?.username || user?.email

  async function handleSignOut() {
    if (isSigningOut) return

    setLogoutError("")
    setIsSigningOut(true)
    try {
      await logout()
      setIsSignOutOpen(false)
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Could not sign out. Please try again.")
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <>
      <header className="flex min-h-16 w-full items-center justify-between gap-3 border-b bg-background px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2 font-semibold">
          <GalleryVerticalEnd aria-hidden="true" className="size-5" />
          <span>TodoForge</span>
        </Link>
        <div className="flex min-w-0 items-center gap-2">
          {userLabel && (
            <span
              title={userLabel}
              className="hidden max-w-48 truncate text-sm text-muted-foreground sm:block"
            >
              {userLabel}
            </span>
          )}
          <ModeToggle />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setLogoutError("")
              setIsSignOutOpen(true)
            }}
          >
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </header>
      <Dialog
        open={isSignOutOpen}
        onOpenChange={(open) => {
          if (isSigningOut) return
          setIsSignOutOpen(open)
          if (!open) setLogoutError("")
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sign out?</DialogTitle>
            <DialogDescription>
              This signs out this device and revokes your other sessions. Other devices may stay signed in until their current access token expires. Your saved tasks stay in your account.
            </DialogDescription>
          </DialogHeader>
          {logoutError && (
            <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {logoutError}
            </p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={isSigningOut}>
                Stay signed in
              </Button>
            </DialogClose>
            <Button type="button" disabled={isSigningOut} onClick={() => void handleSignOut()}>
              {isSigningOut && <LoaderCircle aria-hidden="true" className="animate-spin" />}
              {isSigningOut ? "Signing out..." : "Sign out"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default Navbar
