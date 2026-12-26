import axios from "axios"
import type { AuthResponse } from "../types/auth.types"

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<AuthResponse>(error)) {
    const response = error.response?.data
    const details = response?.errors?.flatMap((item) => Object.values(item)).find(Boolean)
    if (details) return details
    if (response?.message) return response.message
    if (!error.response) return "Could not connect to the server. Check your connection and try again."
  }

  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}
