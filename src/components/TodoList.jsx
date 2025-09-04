import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// GET list
const fetchTodos = async () => {
  const res = await fetch("https://jsonplaceholder.typicode.com/todos?_limit=10");
  if (!res.ok) throw new Error("Network response was not ok");
  return res.json();
};

// PATCH item
const patchTodo = async (updated) => {
  const res = await fetch(`https://jsonplaceholder.typicode.com/todos/${updated.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updated),
  });
  if (!res.ok) throw new Error("Failed to update todo");
  return res.json();
};

export default function TodoList() {
  const qc = useQueryClient();

  // load todos
  const { data: todos, isLoading, isError, error } = useQuery({
    queryKey: ["todos"],
    queryFn: fetchTodos,
  });

  // toggle completed with optimistic update
  const { mutate: toggle } = useMutation({
    mutationFn: patchTodo,
    // optimistic update for immediate UI response
    onMutate: async (updated) => {
      await qc.cancelQueries({ queryKey: ["todos"] });
      const previous = qc.getQueryData(["todos"]);
      qc.setQueryData(["todos"], (old) =>
        old?.map((t) => (t.id === updated.id ? { ...t, completed: updated.completed } : t)) ?? []
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(["todos"], ctx.previous); // rollback
    },
    onSettled: () => {
      // JSONPlaceholder does not persist changes.
      // Keep cache change and skip invalidate to avoid flicker.
      // If your real API persists, prefer:
      // qc.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  if (isLoading) return <span>Loading...</span>;
  if (isError) return <span>Error: {error.message}</span>;

  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id} style={{ textDecoration: todo.completed ? "line-through" : "none" }}>
          <label style={{ display: "flex", gap: ".5rem", alignItems: "center" }}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggle({ ...todo, completed: !todo.completed })}
            />
            {todo.title}
          </label>
        </li>
      ))}
    </ul>
  );
}
