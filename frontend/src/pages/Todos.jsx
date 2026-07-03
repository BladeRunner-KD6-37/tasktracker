import React, { useEffect, useState } from "react";
import { getTodos, createTodo, updateTodo, deleteTodo } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { FiCheckSquare, FiPlus, FiTrash2, FiCalendar, FiFilter, FiFolderPlus, FiClipboard } from "react-icons/fi";

const Todos = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ title: "", description: "", dueDate: "" });
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("all"); // "all" | "active" | "completed"

  const fetchTodos = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getTodos();
      setTodos(data.todos || data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load todos from workspace.");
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

  const showToast = (message, isError = false) => {
    if (isError) {
      setError(message);
      setTimeout(() => setError(""), 3500);
    } else {
      setSuccess(message);
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast("Title is required", true);
      return;
    }
    setSubmitting(true);
    try {
      const newTodo = await createTodo({
        title: form.title.trim(),
        description: form.description.trim(),
        dueDate: form.dueDate || undefined
      });
      setTodos((prev) => [newTodo, ...prev]);
      setForm({ title: "", description: "", dueDate: "" });
      showToast("Todo added successfully!");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to create todo", true);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleComplete = async (todo) => {
    try {
      const isCompleted = !(todo.completed || todo.status === 'completed');
      const updated = await updateTodo(todo._id || todo.id, { completed: isCompleted });
      setTodos((prev) =>
        prev.map((t) => ((t._id === todo._id || t.id === todo.id) ? updated : t))
      );
      showToast(isCompleted ? "Todo completed! 🎉" : "Todo marked active.");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update status", true);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this todo item?")) return;
    try {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t._id !== id && t.id !== id));
      showToast("Todo removed from list.");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete item", true);
    }
  };

  // Filtering todos
  const filteredTodos = todos.filter((todo) => {
    const isCompleted = todo.completed || todo.status === "completed";
    if (activeTab === "active") return !isCompleted;
    if (activeTab === "completed") return isCompleted;
    return true;
  });

  // Calculate metrics
  const activeCount = todos.filter((t) => !(t.completed || t.status === "completed")).length;
  const completedCount = todos.filter((t) => t.completed || t.status === "completed").length;

  return (
    <div className="space-y-8 animate-fade-in relative">
      {/* Dynamic notifications */}
      {success && (
        <div className="toast toast-success">
          <FiCheckSquare className="w-5 h-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="toast toast-error">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span>{error}</span>
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight">My Workspace</h2>
          <p className="text-slate-400 font-medium text-sm mt-1">Manage and structure your personal task items.</p>
        </div>
        
        {/* Status Tab Counters */}
        <div className="flex items-center space-x-1.5 p-1 rounded-xl bg-slate-900/60 border border-slate-900">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "all"
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            All ({todos.length})
          </button>
          <button
            onClick={() => setActiveTab("active")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "active"
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            Active ({activeCount})
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "completed"
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            Completed ({completedCount})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        
        {/* Left Column: Create Form */}
        <div className="glass-panel rounded-2xl p-8 border border-slate-900">
          <h3 className="text-base font-bold text-slate-300 mb-5 flex items-center space-x-2">
            <FiFolderPlus className="text-indigo-400 w-4 h-4" />
            <span>Create New Todo</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="form-group">
              <label htmlFor="title">Task Title</label>
              <input
                id="title"
                name="title"
                type="text"
                required
                placeholder="Buy groceries, plan sprint..."
                value={form.title}
                onChange={handleChange}
                className="bg-slate-950/60 border-slate-800 placeholder-slate-650"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Task Details (Optional)</label>
              <textarea
                id="description"
                name="description"
                rows={3}
                placeholder="Add some notes about this task..."
                value={form.description}
                onChange={handleChange}
                className="bg-slate-950/60 border-slate-800 placeholder-slate-650"
              />
            </div>

            <div className="form-group">
              <label htmlFor="dueDate">Due Date (Optional)</label>
              <div className="relative">
                <input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={handleChange}
                  className="bg-slate-950/60 border-slate-800 text-slate-300"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn btn-primary py-3.5 rounded-xl flex items-center justify-center font-bold text-sm tracking-wide mt-2"
            >
              {submitting ? <LoadingSpinner /> : (
                <>
                  <FiPlus className="w-4 h-4" />
                  <span>Add to Workspace</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Todo List */}
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner />
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 border border-slate-900/60 flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600 mb-4">
                <FiClipboard className="w-7 h-7" />
              </div>
              <h3 className="text-slate-300 font-bold text-base">No tasks found</h3>
              <p className="text-xs text-slate-500 max-w-xs mt-1">
                {activeTab === "all"
                  ? "Your workspace is completely empty. Create a task on the left to start."
                  : `You have no tasks matching the "${activeTab}" filter.`}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredTodos.map((todo) => {
                const isCompleted = todo.completed || todo.status === "completed";
                const hasDueDate = !!todo.dueDate;
                const formattedDueDate = hasDueDate 
                  ? new Date(todo.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                  : "";

                return (
                  <div
                    key={todo.id || todo._id}
                    className={`glass-panel-interactive rounded-xl p-6 flex items-center justify-between gap-6 border ${
                      isCompleted ? "opacity-60 border-slate-900" : "border-slate-800/80 bg-slate-900/40"
                    }`}
                  >
                    <div className="flex items-center space-x-3.5 min-w-0">
                      <label className="todo-checkbox flex-shrink-0">
                        <input
                          type="checkbox"
                          checked={isCompleted}
                          onChange={() => toggleComplete(todo)}
                        />
                        <span className="checkmark" />
                      </label>
                      
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold truncate transition-all duration-300 ${
                          isCompleted ? "line-through text-slate-500" : "text-slate-100"
                        }`}>
                          {todo.title}
                        </p>
                        {todo.description && (
                          <p className="text-xs text-slate-500 truncate mt-0.5 max-w-lg">
                            {todo.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      {hasDueDate && (
                        <div className="flex items-center space-x-1 text-slate-500 text-xs px-2.5 py-1 rounded-lg bg-slate-950/40 border border-slate-900">
                          <FiCalendar className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>{formattedDueDate}</span>
                        </div>
                      )}
                      
                      <button
                        onClick={() => handleDelete(todo._id || todo.id)}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
                        title="Delete Todo"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Todos;
