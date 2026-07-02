import React, { useEffect, useState } from "react";
import { getTodos, createTodo, updateTodo, deleteTodo } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";

const Todos = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", description: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchTodos = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getTodos();
      setTodos(data.todos || data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load todos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const newTodo = await createTodo(form);
      setTodos((prev) => [newTodo, ...prev]);
      setForm({ title: "", description: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create todo");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleComplete = async (todo) => {
    try {
      const updated = await updateTodo(todo._id, { completed: !todo.completed });
      setTodos((prev) => prev.map((t) => (t._id === todo._id ? updated : t)));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update todo");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this todo?")) return;
    try {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete todo");
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h2 className="text-2xl font-bold mb-4 text-indigo-600">My Todos</h2>

      {/* New Todo Form */}
      <form onSubmit={handleSubmit} className="space-y-4 mb-6 p-4 bg-white rounded shadow">
        {error && <p className="text-red-600">{error}</p>}
        <div>
          <label className="block text-sm font-medium text-gray-700" htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            type="text"
            required
            value={form.title}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700" htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
        >
          {submitting ? <LoadingSpinner /> : "Add Todo"}
        </button>
      </form>

      {/* Todo List */}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <ul className="space-y-3">
          {todos.length === 0 ? (
            <p className="text-gray-500">No todos yet. Create one above.</p>
          ) : (
            todos.map((todo) => (
              <li key={todo._id} className="p-4 bg-white rounded shadow flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={!!todo.completed}
                    onChange={() => toggleComplete(todo)}
                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                  />
                  <div>
                    <p className={`font-medium ${todo.completed ? "line-through text-gray-500" : ""}`}>{todo.title}</p>
                    {todo.description && <p className="text-sm text-gray-600">{todo.description}</p>}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(todo._id)}
                  className="text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

export default Todos;
