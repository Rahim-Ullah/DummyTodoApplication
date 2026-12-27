import { useCallback, useEffect, useState, type FormEvent } from "react"
import { Plus, Trash2 } from "lucide-react"
import { createTodo, deleteTodo, getTodos, setTodoCompletion } from "../../apis/todos"
import { useAuth } from "../../hooks/useAuth"
import type { Todo } from "../../types/todo.types"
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

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export function TodoAdd() {
  const { accountKey } = useAuth()
  const [todos, setTodos] = useState<Todo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [busyTodoId, setBusyTodoId] = useState<string | null>(null)
  const [loadError, setLoadError] = useState("")
  const [actionError, setActionError] = useState("")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [todoToDelete, setTodoToDelete] = useState<Todo | null>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")

  useEffect(() => {
    if (!accountKey) return

    let active = true
    void getTodos(accountKey)
      .then((savedTodos) => {
        if (active) {
          setTodos(savedTodos)
          setLoadError("")
        }
      })
      .catch((error: unknown) => {
        if (active) setLoadError(getErrorMessage(error, "Could not load your todos."))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [accountKey])

  const loadTodos = useCallback(async () => {
    if (!accountKey) return

    setIsLoading(true)
    setLoadError("")
    try {
      setTodos(await getTodos(accountKey))
    } catch (error) {
      setLoadError(getErrorMessage(error, "Could not load your todos."))
    } finally {
      setIsLoading(false)
    }
  }, [accountKey])

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!accountKey) {
      setActionError("Your session has expired. Sign in again to manage todos.")
      return
    }
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setActionError("Enter a title before creating a todo.")
      return
    }

    setIsSaving(true)
    setActionError("")
    try {
      const todo = await createTodo(accountKey, trimmedTitle, description.trim())
      setTodos((current) => [todo, ...current])
      setTitle("")
      setDescription("")
      setIsCreateOpen(false)
    } catch (error) {
      setActionError(getErrorMessage(error, "Could not save your todo."))
    } finally {
      setIsSaving(false)
    }
  }

  async function toggleTodo(todo: Todo) {
    if (!accountKey) return

    setBusyTodoId(todo.id)
    setActionError("")
    try {
      const updatedTodo = await setTodoCompletion(accountKey, todo.id, !todo.isComplete)
      setTodos((current) => current.map((item) => item.id === todo.id ? updatedTodo : item))
    } catch (error) {
      setActionError(getErrorMessage(error, "Could not update your todo."))
    } finally {
      setBusyTodoId(null)
    }
  }

  async function confirmDelete() {
    if (!accountKey || !todoToDelete) return

    setIsSaving(true)
    setActionError("")
    try {
      await deleteTodo(accountKey, todoToDelete.id)
      setTodos((current) => current.filter((todo) => todo.id !== todoToDelete.id))
      setIsDeleteOpen(false)
      setTodoToDelete(null)
    } catch (error) {
      setActionError(getErrorMessage(error, "Could not delete your todo."))
    } finally {
      setIsSaving(false)
    }
  }

  const completedCount = todos.filter((todo) => todo.isComplete).length

  return (
    <main className="mx-auto w-full max-w-3xl p-6 md:p-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm text-muted-foreground">Your synced workspace</p>
          <h1 className="text-3xl font-semibold tracking-tight">My todos</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {todos.length} {todos.length === 1 ? "todo" : "todos"} · {completedCount} completed
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button disabled={isLoading || Boolean(loadError)}>
              Create todo <Plus aria-hidden="true" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>Create a todo</DialogTitle>
                <DialogDescription>
                  Add a task to your account. Your todos sync across devices.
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
                <Button type="submit" disabled={!title.trim() || isSaving}>
                  {isSaving ? "Creating..." : "Create todo"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      {actionError && !isCreateOpen && !isDeleteOpen && (
        <p role="alert" className="mb-4 text-sm text-destructive">{actionError}</p>
      )}

      {isLoading ? (
        <p role="status" className="py-10 text-center text-sm text-muted-foreground">Loading todos...</p>
      ) : loadError ? (
        <section className="flex flex-col items-start gap-3 rounded-xl border border-destructive/40 p-6">
          <p role="alert" className="text-sm text-destructive">{loadError}</p>
          <Button type="button" variant="outline" onClick={() => void loadTodos()}>Retry loading</Button>
        </section>
      ) : todos.length === 0 ? (
        <section className="rounded-xl border border-dashed p-10 text-center">
          <h2 className="font-medium">No todos yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">Create your first todo and it will appear here.</p>
        </section>
      ) : (
        <ul className="space-y-3">
          {todos.map((todo) => (
            <li key={todo.id} className="flex items-start gap-3 rounded-xl border bg-card p-4">
              <input
                type="checkbox"
                checked={todo.isComplete}
                disabled={busyTodoId === todo.id}
                onChange={() => void toggleTodo(todo)}
                aria-label={`${todo.isComplete ? "Mark" : "Complete"} ${todo.title}`}
                className="mt-1 size-4 accent-primary"
              />
              <div className="min-w-0 flex-1">
                <p className={todo.isComplete ? "font-medium line-through text-muted-foreground" : "font-medium"}>
                  {todo.title}
                </p>
                {todo.description && (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{todo.description}</p>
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
              “{todoToDelete?.title}” will be removed from your account.
            </DialogDescription>
          </DialogHeader>
          {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="button" variant="destructive" disabled={isSaving} onClick={() => void confirmDelete()}>
              {isSaving ? "Deleting..." : "Delete todo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
