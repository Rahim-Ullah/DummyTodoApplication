import { useState, type FormEvent } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "../ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog"
import { Field, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"
import { Textarea } from "../ui/textarea"
import { useAuth } from "../../hooks/useAuth"
import { readTodos, writeTodos } from "../../lib/todo-storage"
import type { Todo } from "../../types/todo.types"

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function getInitialTodos(accountKey: string | null) {
  if (!accountKey) {
    return { todos: [] as Todo[], error: "" }
  }

  try {
    return { todos: readTodos(accountKey), error: "" }
  } catch (error) {
    return { todos: [] as Todo[], error: getErrorMessage(error, "Could not load your todos.") }
  }
}

export function TodoAdd() {
  const { accountKey, logout } = useAuth()
  const [initialTodos] = useState(() => getInitialTodos(accountKey))
  const [todos, setTodos] = useState(initialTodos.todos)
  const [loadError, setLoadError] = useState(initialTodos.error)
  const [actionError, setActionError] = useState("")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [todoToDelete, setTodoToDelete] = useState<Todo | null>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")

  function saveTodos(nextTodos: Todo[]) {
    if (!accountKey) {
      setActionError("Sign in again to create account-scoped todo storage.")
      return false
    }

    try {
      writeTodos(accountKey, nextTodos)
      setTodos(nextTodos)
      setActionError("")
      return true
    } catch (error) {
      setActionError(getErrorMessage(error, "Could not save your todos."))
      return false
    }
  }

  function retryLoadingTodos() {
    if (!accountKey) return

    try {
      setTodos(readTodos(accountKey))
      setLoadError("")
      setActionError("")
    } catch (error) {
      setLoadError(getErrorMessage(error, "Could not load your todos."))
    }
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setActionError("Enter a title before creating a todo.")
      return
    }

    let id: string
    try {
      id = crypto.randomUUID()
    } catch (error) {
      setActionError(getErrorMessage(error, "This browser cannot create a secure todo ID."))
      return
    }

    const newTodo: Todo = {
      id,
      title: trimmedTitle,
      description: description.trim(),
      isComplete: false,
      createdAt: new Date().toISOString(),
    }

    if (saveTodos([newTodo, ...todos])) {
      setTitle("")
      setDescription("")
      setIsCreateOpen(false)
    }
  }

  function toggleTodo(todoId: string) {
    saveTodos(
      todos.map((todo) =>
        todo.id === todoId ? { ...todo, isComplete: !todo.isComplete } : todo,
      ),
    )
  }

  function confirmDelete() {
    if (!todoToDelete) return

    if (saveTodos(todos.filter((todo) => todo.id !== todoToDelete.id))) {
      setIsDeleteOpen(false)
      setTodoToDelete(null)
    }
  }

  const completedCount = todos.filter((todo) => todo.isComplete).length

  if (!accountKey) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 p-6 md:p-10">
        <p role="alert" className="text-sm text-destructive">
          Sign out and sign back in to set up account-scoped todo storage.
        </p>
        <Button onClick={logout} variant="outline">Sign out</Button>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-3xl p-6 md:p-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm text-muted-foreground">Your browser-local workspace</p>
          <h1 className="text-3xl font-semibold tracking-tight">My todos</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {todos.length} {todos.length === 1 ? "todo" : "todos"} · {completedCount} completed
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button disabled={Boolean(loadError)}>
              Create todo <Plus aria-hidden="true" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>Create a todo</DialogTitle>
                <DialogDescription>
                  Add a task to your account-scoped list. Todos stay in this browser and are not synced.
                </DialogDescription>
              </DialogHeader>
              <FieldGroup className="my-5">
                <Field>
                  <FieldLabel htmlFor="todo-title">Title</FieldLabel>
                  <Input
                    id="todo-title"
                    autoFocus
                    maxLength={160}
                    required
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="What needs to get done?"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="todo-description">Description (optional)</FieldLabel>
                  <Textarea
                    id="todo-description"
                    maxLength={2000}
                    rows={4}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Add a few details"
                  />
                </Field>
              </FieldGroup>
              {actionError && <p role="alert" className="mb-4 text-sm text-destructive">{actionError}</p>}
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={!title.trim() || Boolean(loadError)}>
                  Create todo
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      {actionError && <p role="alert" className="mb-4 text-sm text-destructive">{actionError}</p>}

      {loadError ? (
        <section className="flex flex-col items-start gap-3 rounded-xl border border-destructive/40 p-6">
          <p role="alert" className="text-sm text-destructive">{loadError}</p>
          <p className="text-sm text-muted-foreground">
            If saved data is damaged, clear this account&apos;s todo entry from browser storage, then retry.
          </p>
          <Button type="button" variant="outline" onClick={retryLoadingTodos}>Retry loading</Button>
        </section>
      ) : todos.length === 0 ? (
        <section className="rounded-xl border border-dashed p-10 text-center">
          <h2 className="font-medium">No todos yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Create your first todo and it will appear here.
          </p>
        </section>
      ) : (
        <ul className="space-y-3">
          {todos.map((todo) => (
            <li key={todo.id} className="flex items-start gap-3 rounded-xl border bg-card p-4">
              <input
                type="checkbox"
                checked={todo.isComplete}
                onChange={() => toggleTodo(todo.id)}
                aria-label={`${todo.isComplete ? "Mark" : "Complete"} ${todo.title}`}
                className="mt-1 size-4 accent-primary"
              />
              <div className="min-w-0 flex-1">
                <p className={todo.isComplete ? "font-medium line-through text-muted-foreground" : "font-medium"}>
                  {todo.title}
                </p>
                {todo.description && (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                    {todo.description}
                  </p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  Added {new Date(todo.createdAt).toLocaleDateString()}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Delete ${todo.title}`}
                onClick={() => {
                  setTodoToDelete(todo)
                  setActionError("")
                  setIsDeleteOpen(true)
                }}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={isDeleteOpen}
        onOpenChange={(open) => {
          setIsDeleteOpen(open)
          if (!open) setTodoToDelete(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this todo?</DialogTitle>
            <DialogDescription>
              “{todoToDelete?.title}” will be removed from this browser.
            </DialogDescription>
          </DialogHeader>
          {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="button" variant="destructive" onClick={confirmDelete}>
              Delete todo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
