import type { Todo } from "../types/todo.types"

function getStorageKey(accountKey: string) {
  return `todoforge.todos.v1.${accountKey}`
}

function isTodo(value: unknown): value is Todo {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "isComplete" in value &&
    typeof value.isComplete === "boolean" &&
    "createdAt" in value &&
    typeof value.createdAt === "string" &&
    !Number.isNaN(Date.parse(value.createdAt))
  )
}

export function readTodos(accountKey: string): Todo[] {
  const savedTodos = localStorage.getItem(getStorageKey(accountKey))
  if (savedTodos === null) {
    return []
  }

  let parsedTodos: unknown
  try {
    parsedTodos = JSON.parse(savedTodos)
  } catch (error) {
    throw new Error("Saved todo data is unreadable. Clear this site's todo storage to continue.", {
      cause: error,
    })
  }

  if (!Array.isArray(parsedTodos) || !parsedTodos.every(isTodo)) {
    throw new Error("Saved todo data has an invalid format. Clear this site's todo storage to continue.")
  }

  return parsedTodos
}

export function writeTodos(accountKey: string, todos: Todo[]) {
  localStorage.setItem(getStorageKey(accountKey), JSON.stringify(todos))
}
