import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import {
  Check,
  ListTodo,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react"
import { cn } from "../../lib/utils"
import { createTodo, deleteTodo, getTodos, setTodoCompletion, updateTodo } from "../../apis/todos"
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
} from "../ui/dialog"
import { Field, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"
import { Textarea } from "../ui/textarea"

type TodoFilter = "all" | "active" | "completed"
type TodoSort = "newest" | "oldest" | "title"

const FILTERS: { value: TodoFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
]

const SORTS: { value: TodoSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "title", label: "A–Z" },
]

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value))
}

export function TodoAdd() {
  const { accountKey } = useAuth()
  const [todos, setTodos] = useState<Todo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [busyTodoIds, setBusyTodoIds] = useState<Set<string>>(() => new Set())
  const [loadError, setLoadError] = useState("")
  const [actionError, setActionError] = useState("")
  const [notice, setNotice] = useState("")
  const [filter, setFilter] = useState<TodoFilter>("all")
  const [sortBy, setSortBy] = useState<TodoSort>("newest")
  const [search, setSearch] = useState("")
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [todoToDelete, setTodoToDelete] = useState<Todo | null>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")

  const loadTodos = useCallback(async () => {
    if (!accountKey) {
      setTodos([])
      setIsLoading(false)
      return
    }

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

  const activeCount = todos.filter((todo) => !todo.isComplete).length
  const completedCount = todos.length - activeCount

  const visibleTodos = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase()
    const matchingTodos = todos.filter((todo) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "active" && !todo.isComplete) ||
        (filter === "completed" && todo.isComplete)
      const matchesSearch =
        !normalizedSearch ||
        todo.title.toLocaleLowerCase().includes(normalizedSearch) ||
        todo.description.toLocaleLowerCase().includes(normalizedSearch)

      return matchesFilter && matchesSearch
    })

    return matchingTodos.sort((first, second) => {
      if (sortBy === "title") return first.title.localeCompare(second.title, undefined, { sensitivity: "base" })

      const dateDifference = new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime()
      return sortBy === "newest" ? -dateDifference : dateDifference
    })
  }, [filter, search, sortBy, todos])

  function setTodoBusy(todoId: string, isBusy: boolean) {
    setBusyTodoIds((current) => {
      const next = new Set(current)
      if (isBusy) next.add(todoId)
      else next.delete(todoId)
      return next
    })
  }

  function resetEditor() {
    setEditingTodo(null)
    setTitle("")
    setDescription("")
    setActionError("")
  }

  function openCreateDialog() {
    resetEditor()
    setNotice("")
    setIsEditorOpen(true)
  }

  function openEditDialog(todo: Todo) {
    setEditingTodo(todo)
    setTitle(todo.title)
    setDescription(todo.description)
    setActionError("")
    setNotice("")
    setIsEditorOpen(true)
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!accountKey) {
      setActionError("Your session has expired. Sign in again to manage todos.")
      return
    }

    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setActionError("Add a short title before saving.")
      return
    }

    setIsSaving(true)
    setActionError("")
    setNotice("")
    if (editingTodo) setTodoBusy(editingTodo.id, true)

    try {
      if (editingTodo) {
        const savedTodo = await updateTodo(
          accountKey,
          editingTodo.id,
          cleanTitle,
          description.trim(),
        )
        setTodos((current) => current.map((todo) => todo.id === savedTodo.id ? savedTodo : todo))
        setNotice("Your changes are saved.")
      } else {
        const createdTodo = await createTodo(accountKey, cleanTitle, description.trim())
        setTodos((current) => [createdTodo, ...current])
        setFilter("all")
        setSearch("")
        setNotice("Task added.")
      }

      setIsEditorOpen(false)
      resetEditor()
    } catch (error) {
      setActionError(getErrorMessage(error, "Could not save your todo. Please try again."))
    } finally {
      if (editingTodo) setTodoBusy(editingTodo.id, false)
      setIsSaving(false)
    }
  }

  async function toggleTodo(todo: Todo) {
    if (!accountKey || busyTodoIds.has(todo.id)) return

    setTodoBusy(todo.id, true)
    setActionError("")
    setNotice("")
    try {
      const updatedTodo = await setTodoCompletion(accountKey, todo.id, !todo.isComplete)
      setTodos((current) => current.map((item) => item.id === todo.id ? updatedTodo : item))
      setNotice(updatedTodo.isComplete ? "Task completed." : "Task marked active.")
    } catch (error) {
      setActionError(getErrorMessage(error, "Could not update your todo. Please try again."))
    } finally {
      setTodoBusy(todo.id, false)
    }
  }

  async function confirmDelete() {
    if (!accountKey || !todoToDelete || isSaving) return

    setIsSaving(true)
    setActionError("")
    setNotice("")
    setTodoBusy(todoToDelete.id, true)
    try {
      await deleteTodo(accountKey, todoToDelete.id)
      setTodos((current) => current.filter((todo) => todo.id !== todoToDelete.id))
      setIsDeleteOpen(false)
      setNotice("Task deleted.")
      setTodoToDelete(null)
    } catch (error) {
      setActionError(getErrorMessage(error, "Could not delete your todo. Please try again."))
    } finally {
      setTodoBusy(todoToDelete.id, false)
      setIsSaving(false)
    }
  }

  const filterCounts: Record<TodoFilter, number> = {
    all: todos.length,
    active: activeCount,
    completed: completedCount,
  }
  const progress = todos.length === 0 ? 0 : Math.round((completedCount / todos.length) * 100)
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date())

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
      <header className="mb-7 grid items-end gap-5 md:grid-cols-[minmax(0,1fr)_minmax(260px,0.38fr)]">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">{today}</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Your day, in focus.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            {isLoading
              ? "Gathering today’s work..."
              : loadError
                ? "Task totals are temporarily unavailable."
                : activeCount === 0 && todos.length > 0
                  ? "Everything is complete. A very good place to be."
                  : `${activeCount} ${activeCount === 1 ? "task" : "tasks"} left to move forward.`}
          </p>
        </div>
        <div className="rounded-lg border border-border/80 bg-card/80 p-4 shadow-[0_12px_35px_oklch(0.2_0.02_250/0.06)] backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Daily progress</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{progress}%</p>
            </div>
            <Button type="button" className="h-10 px-4" disabled={isLoading} onClick={openCreateDialog}>
              <Plus aria-hidden="true" />
              New task
            </Button>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted" aria-label={`${progress}% of tasks completed`}>
            <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </header>

      <section className="overflow-hidden rounded-lg border border-border/80 bg-card shadow-[0_18px_50px_oklch(0.2_0.02_250/0.07)]">
        <div className="border-b p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold">Task list</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {isLoading
                  ? "Loading your tasks..."
                  : loadError
                    ? "Your task list couldn’t be refreshed."
                    : todos.length === 0
                      ? "Your tasks will appear here."
                      : `${activeCount} ${activeCount === 1 ? "task" : "tasks"} remaining.`}
              </p>
            </div>
            {todos.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void loadTodos()}
                disabled={isLoading || isSaving || busyTodoIds.size > 0}
              >
                <RefreshCw className={cn("size-4", isLoading && "animate-spin")} aria-hidden="true" />
                Refresh
              </Button>
            )}
          </div>

          {todos.length > 0 && (
            <div className="mt-5 space-y-4">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Filter by status</p>
                  <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
                  {FILTERS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={filter === option.value}
                      onClick={() => setFilter(option.value)}
                      onPointerMove={(event) => {
                        if (event.pointerType !== "mouse") return
                        const rect = event.currentTarget.getBoundingClientRect()
                        event.currentTarget.style.setProperty("--liquid-x", `${event.clientX - rect.left}px`)
                        event.currentTarget.style.setProperty("--liquid-y", `${event.clientY - rect.top}px`)
                      }}
                      className={cn(
                        "liquid-control relative isolate inline-flex min-h-10 cursor-pointer items-center gap-2 overflow-hidden rounded-lg border px-3 py-2 text-sm font-medium transition-[color,background-color,border-color,box-shadow,transform,border-radius] duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1 hover:scale-[1.025] active:scale-[0.91] active:rounded-[1.1rem] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        filter === option.value
                          ? "liquid-selected border-primary bg-primary text-primary-foreground shadow-[0_10px_28px_oklch(0.58_0.19_255/0.22)]"
                          : "border-border bg-background text-foreground shadow-sm hover:border-primary/30 hover:bg-primary/[0.055]",
                      )}
                    >
                      {option.label}
                      <span className={cn(
                        "min-w-5 rounded px-1 text-center text-xs tabular-nums",
                        filter === option.value ? "bg-primary-foreground/15" : "bg-muted text-muted-foreground",
                      )}>
                        {filterCounts[option.value]}
                      </span>
                    </button>
                  ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-[minmax(12rem,1fr)_auto] sm:items-end xl:w-[min(100%,34rem)]">
                  <label className="block space-y-2">
                    <span className="text-xs font-medium text-muted-foreground">Search tasks</span>
                    <span className="relative block">
                      <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                      />
                      <Input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Title or details"
                        className="h-10 pl-9"
                      />
                    </span>
                  </label>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">Sort by</p>
                    <div role="group" aria-label="Sort tasks" className="flex gap-1 rounded-lg border bg-background p-1">
                      {SORTS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={sortBy === option.value}
                          onClick={() => setSortBy(option.value)}
                          onPointerMove={(event) => {
                            if (event.pointerType !== "mouse") return
                            const rect = event.currentTarget.getBoundingClientRect()
                            event.currentTarget.style.setProperty("--liquid-x", `${event.clientX - rect.left}px`)
                            event.currentTarget.style.setProperty("--liquid-y", `${event.clientY - rect.top}px`)
                          }}
                          className={cn(
                            "liquid-control relative isolate min-h-8 flex-1 cursor-pointer rounded-md px-2 text-xs font-medium transition-[color,background-color,box-shadow,transform,border-radius] duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:scale-[1.03] active:scale-[0.91] active:rounded-xl motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            sortBy === option.value
                              ? "liquid-selected bg-primary text-primary-foreground shadow-[0_8px_22px_oklch(0.58_0.19_255/0.18)]"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground" aria-live="polite">
                Showing {visibleTodos.length} of {todos.length} tasks
              </p>
            </div>
          )}
        </div>

        {notice && (
          <p role="status" className="mx-5 mt-4 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 sm:mx-6">
            <Check aria-hidden="true" className="size-4 shrink-0" />
            {notice}
          </p>
        )}
        {actionError && !isEditorOpen && !isDeleteOpen && (
          <p role="alert" className="mx-5 mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive sm:mx-6">
            {actionError}
          </p>
        )}

        <div className="p-4 sm:p-5">
          {isLoading ? (
            <div role="status" aria-label="Loading your tasks" className="divide-y">
              <span className="sr-only">Loading tasks...</span>
              {[0, 1, 2].map((item) => (
                <div key={item} aria-hidden="true" className="flex animate-pulse items-center gap-4 py-5">
                  <span className="size-5 rounded border bg-muted" />
                  <span className="h-4 w-1/3 rounded bg-muted" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-5 py-8 text-center">
              <p role="alert" className="font-medium text-destructive">{loadError}</p>
              <p className="mt-1 text-sm text-muted-foreground">Your saved tasks are safe. Try loading them again.</p>
              <Button type="button" variant="outline" className="mt-4" onClick={() => void loadTodos()}>
                <RefreshCw aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : todos.length === 0 ? (
            <div className="rounded-lg border border-dashed px-5 py-10 text-center">
              <span className="mx-auto flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <ListTodo aria-hidden="true" className="size-6" />
              </span>
              <h3 className="mt-3 font-semibold">No tasks yet</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                Add your first task and it will show up here.
              </p>
              <Button type="button" variant="outline" className="mt-4" onClick={openCreateDialog}>
                <Plus aria-hidden="true" />
                Add task
              </Button>
            </div>
          ) : visibleTodos.length === 0 ? (
            <div className="rounded-lg border border-dashed px-5 py-8 text-center">
              <h3 className="font-medium">No tasks match these filters</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Clear the search or choose a different status.
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setFilter("all")
                  setSearch("")
                }}
              >
                Reset filters
              </Button>
            </div>
          ) : (
            <ul className="divide-y" aria-label="Your tasks">
              {visibleTodos.map((todo) => {
                const isBusy = busyTodoIds.has(todo.id)

                return (
                  <li
                    key={todo.id}
                    className="task-row group -mx-4 flex items-start gap-3 border-l-2 border-l-transparent px-4 py-5 transition-colors hover:border-l-primary hover:bg-primary/[0.025] sm:-mx-5 sm:gap-4 sm:px-5"
                  >
                    <div className="pt-0.5">
                      <input
                        type="checkbox"
                        checked={todo.isComplete}
                        disabled={isBusy}
                        onChange={() => void toggleTodo(todo)}
                        aria-label={`${todo.isComplete ? "Mark as active" : "Complete"}: ${todo.title}`}
                        className="size-5 cursor-pointer rounded accent-primary transition-transform duration-200 ease-out active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-wait"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={cn(
                            "break-words font-medium leading-6",
                            todo.isComplete && "text-muted-foreground line-through decoration-muted-foreground/60",
                          )}
                        >
                          {todo.title}
                        </h3>
                        {isBusy && (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <LoaderCircle aria-hidden="true" className="size-3 animate-spin" />
                            Saving
                          </span>
                        )}
                      </div>
                      {todo.description && (
                        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
                          {todo.description}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-muted-foreground">
                        Added {formatDate(todo.createdAt)}{todo.isComplete ? " · Completed" : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={isBusy}
                        aria-label={`Edit ${todo.title}`}
                        onClick={() => openEditDialog(todo)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground hover:text-destructive"
                        disabled={isBusy}
                        aria-label={`Delete ${todo.title}`}
                        onClick={() => {
                          setTodoToDelete(todo)
                          setActionError("")
                          setNotice("")
                          setIsDeleteOpen(true)
                        }}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>

      <Dialog
        open={isEditorOpen}
        onOpenChange={(open) => {
          if (isSaving) return
          setIsEditorOpen(open)
          if (!open) resetEditor()
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleSave}>
            <DialogHeader>
              <DialogTitle>{editingTodo ? "Edit task" : "Add a task"}</DialogTitle>
              <DialogDescription>
                {editingTodo
                  ? "Make a change. Your saved task updates when you save."
                  : "Write down one thing you’d like to get done."}
              </DialogDescription>
            </DialogHeader>
            <FieldGroup className="my-5">
              <Field>
                <FieldLabel htmlFor="todo-title">Task</FieldLabel>
                <Input
                  id="todo-title"
                  autoFocus
                  autoComplete="off"
                  maxLength={160}
                  required
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value)
                    setActionError("")
                  }}
                  placeholder="What needs to get done?"
                  disabled={isSaving}
                />
                <p className="text-xs text-muted-foreground">{title.length}/160 characters</p>
              </Field>
              <Field>
                <FieldLabel htmlFor="todo-description">Details (optional)</FieldLabel>
                <Textarea
                  id="todo-description"
                  maxLength={2000}
                  rows={4}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Add any details that will help you later"
                  disabled={isSaving}
                />
              </Field>
            </FieldGroup>
            {actionError && <p role="alert" className="mb-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{actionError}</p>}
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isSaving}>Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={!title.trim() || isSaving}>
                {isSaving && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                {isSaving ? "Saving..." : editingTodo ? "Save changes" : "Add task"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isDeleteOpen}
        onOpenChange={(open) => {
          if (isSaving) return
          setIsDeleteOpen(open)
          if (!open) {
            setTodoToDelete(null)
            setActionError("")
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this task?</DialogTitle>
            <DialogDescription>
              “{todoToDelete?.title}” will be removed from your account. This can’t be undone.
            </DialogDescription>
          </DialogHeader>
          {actionError && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{actionError}</p>}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={isSaving}>Keep task</Button>
            </DialogClose>
            <Button type="button" variant="destructive" disabled={isSaving} onClick={() => void confirmDelete()}>
              {isSaving && <LoaderCircle aria-hidden="true" className="animate-spin" />}
              {isSaving ? "Deleting..." : "Delete task"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
