import { useState } from "react"
import { Check, LoaderCircle, LogOut } from "lucide-react"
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
      <header className="sticky top-0 z-40 flex min-h-16 w-full items-center justify-between gap-3 border-b border-border/70 bg-background/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-3 font-semibold">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-[0_8px_24px_oklch(0.58_0.19_255/0.22)]">
            <Check aria-hidden="true" className="size-5 stroke-[2.5]" />
          </span>
          <span className="text-[15px] tracking-tight">TodoForge</span>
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
