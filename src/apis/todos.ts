import { getSupabaseClient } from "../lib/supabase"
import type { Database } from "../types/database.types"
import type { Todo } from "../types/todo.types"

type TodoRow = Database["public"]["Tables"]["todos"]["Row"]
type TodoSelection = Omit<TodoRow, "user_id">
const TODO_COLUMNS = "id,title,description,is_complete,created_at" as const

function toTodo(row: TodoSelection): Todo {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    isComplete: row.is_complete,
    createdAt: row.created_at,
  }
}

export async function getTodos(userId: string): Promise<Todo[]> {
  const { data, error } = await getSupabaseClient()
    .from("todos")
    .select(TODO_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  if (!data) throw new Error("The server returned no todo list.")
  return data.map(toTodo)
}

export async function createTodo(userId: string, title: string, description: string): Promise<Todo> {
  const { data, error } = await getSupabaseClient()
    .from("todos")
    .insert({ user_id: userId, title, description })
    .select(TODO_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  if (!data) throw new Error("The server did not return the created todo.")
  return toTodo(data)
}

export async function setTodoCompletion(
  userId: string,
  todoId: string,
  isComplete: boolean,
): Promise<Todo> {
  const { data, error } = await getSupabaseClient()
    .from("todos")
    .update({ is_complete: isComplete })
    .eq("user_id", userId)
    .eq("id", todoId)
    .select(TODO_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  if (!data) throw new Error("The server did not return the updated todo.")
  return toTodo(data)
}

export async function updateTodo(
  userId: string,
  todoId: string,
  title: string,
  description: string,
): Promise<Todo> {
  const { data, error } = await getSupabaseClient()
    .from("todos")
    .update({ title, description })
    .eq("user_id", userId)
    .eq("id", todoId)
    .select(TODO_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  if (!data) throw new Error("The server did not return the updated todo.")
  return toTodo(data)
}

export async function deleteTodo(userId: string, todoId: string): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("todos")
    .delete()
    .eq("user_id", userId)
    .eq("id", todoId)
    .select("id")
    .single()

  if (error) throw new Error(error.message)
}
