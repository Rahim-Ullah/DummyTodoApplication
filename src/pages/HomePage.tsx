
import { Button } from '../components/ui/button'
import { ModeToggle } from '../components/layouts/mode-toggle'
import { GalleryVerticalEnd } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const HomePage = () => {
  const navigate = useNavigate()
  return (
    <main className="min-h-svh bg-background">
      <header className="flex justify-end p-4">
        <ModeToggle />
      </header>
      <section className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
        <GalleryVerticalEnd className="mb-5 size-14" aria-hidden="true" />
        <h1 className="text-4xl font-bold">Welcome to TodoForge!</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Stay organized and make progress with a task list that is ready whenever you are.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={() => navigate("/signup")}>Get started</Button>
          <Button variant="outline" onClick={() => navigate("/login")}>Sign in</Button>
        </div>
      </section>
    </main>
  )
}

export default HomePage