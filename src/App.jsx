import AddTodo from "./components/AddTodo.jsx";
import TodoList from "./components/TodoList.jsx";

export default function App() {
  return (
    <main style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>Todos • TanStack Query</h1>
      <AddTodo />
      <hr />
      <TodoList />
    </main>
  );
}
