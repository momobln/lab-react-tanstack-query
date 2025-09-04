import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const createTodo = async (newTodo) => {
  const res = await fetch("https://jsonplaceholder.typicode.com/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newTodo),
  });
  if (!res.ok) throw new Error("Network response was not ok");
  return res.json();
};

export default function AddTodo() {
  const [title, setTitle] = useState("");
  const qc = useQueryClient();

  const { mutate, isLoading, isError, error } = useMutation({
    mutationFn: createTodo,
    // optimistic add
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: ["todos"] });
      const previous = qc.getQueryData(["todos"]);
      const optimistic = { id: Date.now(), title: vars.title, completed: false, userId: 1 };
      qc.setQueryData(["todos"], (old) => (old ? [optimistic, ...old] : [optimistic]));
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(["todos"], ctx.previous); // rollback
    },
    onSettled: () => {
      // With a real API use:
      // qc.invalidateQueries({ queryKey: ["todos"] });
      // JSONPlaceholder is fake, so we keep optimistic cache.
    },
    onSuccess: () => setTitle(""),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    mutate({ title: title.trim(), completed: false, userId: 1 });
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", gap: ".5rem", marginBottom: "1rem" }}>
      <input
        type="text"
        placeholder="New To-Do"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="New todo title"
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Adding" : "Add"}
      </button>
      {isError && <small style={{ color: "crimson" }}>{error.message}</small>}
    </form>
  );
}
