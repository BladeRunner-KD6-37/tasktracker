import React, { useEffect, useState } from "react";
import { getTodos, createTodo, updateTodo, deleteTodo } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { FiCheckSquare, FiPlus, FiTrash2, FiCalendar, FiFolderPlus, FiClipboard, FiClock } from "react-icons/fi";

const Todos = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ title: "", description: "", dueDate: "" });
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("all"); // "all" | "active" | "completed"
  const [deletingId, setDeletingId] = useState(null); // Visual deletion transition state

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

  // Intersection Observer for scroll-reveal staggered animation
  useEffect(() => {
    if (loading || todos.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    const items = document.querySelectorAll(".todo-item");
    items.forEach((item) => observer.observe(item));

    return () => {
      items.forEach((item) => {
        try {
          observer.unobserve(item);
        } catch (e) {
          // ignore
        }
      });
    };
  }, [loading, todos, activeTab]);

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
    
    // Trigger visual collapse transition
    setDeletingId(id);
    
    // Wait for the collapse animation duration
    setTimeout(async () => {
      try {
        await deleteTodo(id);
        setTodos((prev) => prev.filter((t) => t._id !== id && t.id !== id));
        showToast("Todo removed from list.");
      } catch (err) {
        showToast(err.response?.data?.message || "Failed to delete item", true);
      } finally {
        setDeletingId(null);
      }
    }, 400);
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
    <div className="todos-page" style={{ position: 'relative' }}>
      {/* Dynamic notifications */}
      {success && (
        <div className="toast toast-success">
          <FiCheckSquare style={{ width: '18px', height: '18px' }} />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="toast toast-error">
          <FiClock style={{ width: '18px', height: '18px' }} />
          <span>{error}</span>
        </div>
      )}

      {/* Header section */}
      <div className="editorial-header">
        <h2 className="editorial-title">My Workspace</h2>
        <p className="editorial-subtitle">Manage and structure your personal task items.</p>
      </div>

      {/* Grid Layout Container */}
      <div className="todos-grid-layout">
        
        {/* Left Column: Input Form + Task List (Primary column) */}
        <div className="todos-main-col">
          
          {/* Create Todo Form */}
          <div className="editorial-card todo-form-container">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiFolderPlus style={{ color: 'var(--accent-color)', width: '18px', height: '18px' }} />
              <span>Create New Todo</span>
            </h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="title">Task Title</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  placeholder="e.g. Plan sprint, Buy groceries..."
                  value={form.title}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="description">Details (Optional)</label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  placeholder="Add some notes about this task..."
                  value={form.description}
                  onChange={handleChange}
                  className="form-textarea"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dueDate">Due Date (Optional)</label>
                <input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary"
                style={{ alignSelf: 'flex-start', marginTop: '8px' }}
              >
                {submitting ? <LoadingSpinner /> : (
                  <>
                    <FiPlus style={{ width: '16px', height: '16px' }} />
                    <span>Add to Workspace</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Todo List Area */}
          <div className="todo-list-container">
            {loading ? (
              <div className="loading-container">
                <div className="editorial-spinner" />
              </div>
            ) : filteredTodos.length === 0 ? (
              <div className="editorial-card empty-state">
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--bg-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  <FiClipboard style={{ width: '22px', height: '22px' }} />
                </div>
                <h3>No tasks found</h3>
                <p>
                  {activeTab === "all"
                    ? "Your workspace is completely empty. Create a task above to start."
                    : `You have no tasks matching the "${activeTab}" filter.`}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {filteredTodos.map((todo, index) => {
                  const isCompleted = todo.completed || todo.status === "completed";
                  const hasDueDate = !!todo.dueDate;
                  const formattedDueDate = hasDueDate 
                    ? new Date(todo.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                    : "";
                  const isDeleting = deletingId === (todo._id || todo.id);

                  return (
                    <div
                      key={todo.id || todo._id}
                      className={`todo-item ${isCompleted ? "is-completed" : ""} ${isDeleting ? "is-deleting" : ""}`}
                      style={{ '--stagger-index': index }}
                    >
                      <div className="todo-item-left">
                        <label className="todo-checkbox">
                          <input
                            type="checkbox"
                            checked={isCompleted}
                            onChange={() => toggleComplete(todo)}
                          />
                          <span className="checkmark" />
                        </label>
                        
                        <div className="todo-item-info">
                          <p className="todo-item-title">
                            {todo.title}
                          </p>
                          {todo.description && (
                            <p className="todo-item-description">
                              {todo.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="todo-item-right">
                        {hasDueDate && (
                          <div className="todo-item-due-badge">
                            <FiCalendar style={{ width: '12px', height: '12px' }} />
                            <span>{formattedDueDate}</span>
                          </div>
                        )}
                        
                        <button
                          onClick={() => handleDelete(todo._id || todo.id)}
                          className="todo-item-delete-btn"
                          title="Delete Todo"
                        >
                          <FiTrash2 style={{ width: '15px', height: '15px' }} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Stats & Filters (Sidebar) */}
        <div className="todos-sidebar-col">
          {/* Filters Card */}
          <div className="editorial-card">
            <h3 className="sidebar-title">Filters</h3>
            <div className="tab-counters">
              <button
                onClick={() => setActiveTab("all")}
                className={`tab-counter-btn ${activeTab === "all" ? "active" : ""}`}
              >
                All ({todos.length})
              </button>
              <button
                onClick={() => setActiveTab("active")}
                className={`tab-counter-btn ${activeTab === "active" ? "active" : ""}`}
              >
                Active ({activeCount})
              </button>
              <button
                onClick={() => setActiveTab("completed")}
                className={`tab-counter-btn ${activeTab === "completed" ? "active" : ""}`}
              >
                Completed ({completedCount})
              </button>
            </div>
          </div>
          
          {/* Progress Card */}
          <div className="editorial-card">
            <h3 className="sidebar-title">Progress</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700 }}>
                <span>Completion Rate</span>
                <span>{todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0}%</span>
              </div>
              <div className="progress-rate-bar-outer">
                <div
                  className="progress-rate-bar-inner"
                  style={{ width: `${todos.length > 0 ? (completedCount / todos.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>

          {/* Inspirational/Focus Card */}
          <div className="editorial-card desktop-only" style={{ backgroundColor: 'var(--bg-color-alt)' }}>
            <h3 className="sidebar-title" style={{ borderColor: 'rgba(12,10,9,0.12)' }}>Focus</h3>
            <p style={{ fontSize: '0.85rem', fontWeight: 500, lineHeight: 1.6 }}>
              "Simplify your workflow. Clear your mind. Breathe. Break down big challenges into small, checkable tasks."
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Todos;
