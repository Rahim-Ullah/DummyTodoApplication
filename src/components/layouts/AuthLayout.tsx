import type { ReactNode } from "react"
import { GalleryVerticalEnd } from "lucide-react"
import { Link } from "react-router-dom"
import { ModeToggle } from "./mode-toggle"

type Props = {
  children: ReactNode
}

export function AuthLayout({ children }: Props) {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-12">
      <div className="fixed right-4 top-4 z-10">
        <ModeToggle />
      </div>
      <div className="w-full max-w-md">
        <Link
          to="/"
          aria-label="TodoForge home"
          className="mx-auto flex w-fit items-center gap-2 font-semibold"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GalleryVerticalEnd aria-hidden="true" className="size-5" />
          </span>
          TodoForge
        </Link>
        <div className="mt-6">{children}</div>
        <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
          Your tasks are saved to your account and available when you sign in.
        </p>
      </div>
    </main>
  )
}
