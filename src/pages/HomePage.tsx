
import { Button } from '../components/ui/button'
import { ModeToggle } from '../components/layouts/mode-toggle'
import { GalleryVerticalEnd } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const HomePage = () => {
  const { isAuth, initialized, user } = useAuth()

  if (!initialized) {
    return <main className="p-8 text-center" role="status">Restoring your session...</main>
  }

  return (
    <main className="min-h-svh bg-background">
      <header className="flex justify-end p-4">
        <ModeToggle />
      </header>
      <section className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
        <GalleryVerticalEnd className="mb-5 size-14" aria-hidden="true" />
        <h1 className="text-4xl font-bold">
          {isAuth
            ? user?.username
              ? `Welcome back, ${user.username}`
              : "Welcome back"
            : "Welcome to TodoForge"}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {isAuth
            ? "Your tasks are saved to your account. Pick up where you left off."
            : "Create a task list, save it to your account, and pick up where you left off."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {isAuth ? (
            <Button asChild>
              <Link to="/dashboard">Open dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild><Link to="/signup">Get started</Link></Button>
              <Button asChild variant="outline"><Link to="/login">Sign in</Link></Button>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

export default HomePage