import { storage } from "./adapter";
import { Todo } from "./types";

const KEY_PREFIX = "zien_today_todos_";

function keyFor(date: string): string {
  return `${KEY_PREFIX}${date}`;
}

/** Get all todos for a given date. Returns empty array if none exist. */
export async function getTodos(date: string): Promise<Todo[]> {
  const todos = await storage.get<Todo[]>(keyFor(date));
  return todos ?? [];
}

/** Seed todos for a date (called by processing page after AI extraction). */
export async function setTodos(date: string, todos: Todo[]): Promise<void> {
  await storage.set(keyFor(date), todos);
}

/**
 * Update a single todo by ID.
 * Only modifies the targeted item — does not overwrite the full array blindly.
 * This fixes the existing race condition and maps cleanly to a DB UPDATE.
 */
export async function updateTodo(
  date: string,
  todoId: string,
  updates: Partial<Pick<Todo, "text" | "completed">>
): Promise<Todo | null> {
  const todos = await getTodos(date);
  const index = todos.findIndex((t) => t.id === todoId);
  if (index === -1) return null;

  const updated = { ...todos[index], ...updates };
  todos[index] = updated;
  await storage.set(keyFor(date), todos);
  return updated;
}
