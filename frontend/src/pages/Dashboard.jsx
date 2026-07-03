import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getTodos, createTodo, updateTodo } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { FiCheckSquare, FiClock, FiActivity, FiArrowRight, FiPlus, FiChevronRight, FiTrendingUp } from "react-icons/fi";

const Dashboard = () => {
  const { user } = useAuth();
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickTitle, setQuickTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const fetchTodos = async () => {
    try {
      const data = await getTodos();
      setTodos(data.todos || data);
    } catch (err) {
      console.error("Failed to load dashboard todos", err);
      setError("Unable to sync stats");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    setAdding(true);
    try {
      const newTodo = await createTodo({ title: quickTitle.trim(), description: "" });
      setTodos((prev) => [newTodo, ...prev]);
      setQuickTitle("");
    } catch (err) {
      console.error("Failed to quick-add todo", err);
    } finally {
      setAdding(false);
    }
  };

  const handleToggleTodo = async (todo) => {
    try {
      const isCompleted = !(todo.completed || todo.status === 'completed');
      const updated = await updateTodo(todo._id || todo.id, { completed: isCompleted });
      
      setTodos((prev) =>
        prev.map((t) => ((t._id === todo._id || t.id === todo.id) ? updated : t))
      );
    } catch (err) {
      console.error("Failed to toggle todo status", err);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  // Compute metrics
  const totalCount = todos.length;
  const completedCount = todos.filter((t) => t.completed || t.status === "completed").length;
  const pendingCount = totalCount - completedCount;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  
  // Get active pending tasks for preview
  const pendingTasksPreview = todos.filter((t) => !(t.completed || t.status === "completed")).slice(0, 4);

  return (
    <div className="dashboard-page">
      {/* Welcome Banner Card */}
      <div className="welcome-banner">
        <div className="welcome-banner-circle" />
        <div className="welcome-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h1 className="welcome-title">
              {getGreeting()}, <span>{user?.name || "Productive User"}!</span>
            </h1>
            <p style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-muted)' }}>
              Ready to win the day? You have <strong style={{ color: 'var(--accent-color)', fontWeight: 800 }}>{pendingCount} pending</strong> tasks on your list.
            </p>
          </div>
          <Link
            to="/todos"
            className="btn btn-primary"
            style={{ textDecoration: 'none' }}
          >
            <span>Manage All Todos</span>
            <FiArrowRight style={{ width: '16px', height: '16px' }} />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="editorial-spinner" />
        </div>
      ) : (
        <div className="todos-grid-layout">
          
          {/* Left Column: Stats & Quick Add */}
          <div className="todos-main-col">
            
            {/* Stats Metrics Cards */}
            <div className="dashboard-stats-grid">
              <div className="stat-card">
                <div className="stat-icon-wrap stat-icon-purple">
                  <FiCheckSquare style={{ width: '22px', height: '22px' }} />
                </div>
                <div>
                  <p className="stat-label">Total Items</p>
                  <p className="stat-num">{totalCount}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon-wrap stat-icon-green">
                  <FiActivity style={{ width: '22px', height: '22px' }} />
                </div>
                <div>
                  <p className="stat-label">Completed</p>
                  <p className="stat-num">{completedCount}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon-wrap stat-icon-red">
                  <FiClock style={{ width: '22px', height: '22px' }} />
                </div>
                <div>
                  <p className="stat-label">Pending</p>
                  <p className="stat-num">{pendingCount}</p>
                </div>
              </div>
            </div>

            {/* Quick Add Form Widget */}
            <div className="editorial-card">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiPlus style={{ color: 'var(--accent-color)', width: '18px', height: '18px' }} />
                <span>Quick Add Task</span>
              </h3>
              <form onSubmit={handleQuickAdd} style={{ display: 'flex', gap: '12px' }}>
                <input
                  type="text"
                  placeholder="What needs to be done next?"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  className="form-input"
                  style={{ flexGrow: 1 }}
                  required
                />
                <button
                  type="submit"
                  disabled={adding || !quickTitle.trim()}
                  className="btn btn-primary"
                  style={{ padding: '12px 24px' }}
                >
                  {adding ? <LoadingSpinner /> : "Add Todo"}
                </button>
              </form>
            </div>

            {/* Completion Rate Widget */}
            <div className="editorial-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FiTrendingUp style={{ color: 'var(--accent-color)', width: '18px', height: '18px' }} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Completion Rate</h3>
                </div>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-color)' }}>
                  {completionPercentage}%
                </span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Keep checking off tasks to hit a perfect score this week. Your progress updates in real-time.
              </p>
              <div className="progress-rate-bar-outer">
                <div
                  className="progress-rate-bar-inner"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
            </div>

          </div>

          {/* Right Column: Today's Focus Preview */}
          <div className="todos-sidebar-col">
            <div className="editorial-card" style={{ display: 'flex', flexDirection: 'column', minHeight: '320px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Today's Focus</h3>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', backgroundColor: 'var(--accent-light)', color: 'var(--accent-color)', borderRadius: '12px' }}>
                  {pendingTasksPreview.length} Active
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flexGrow: 1 }}>
                {pendingTasksPreview.length === 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', flexGrow: 1, padding: '24px 12px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--bg-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success-color)', marginBottom: '12px' }}>
                      <FiCheckSquare style={{ width: '20px', height: '20px' }} />
                    </div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>All caught up!</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      No active pending tasks. Add a quick task to kickstart your work.
                    </p>
                  </div>
                ) : (
                  pendingTasksPreview.map((todo) => (
                    <div
                      key={todo._id || todo.id}
                      className="todo-item revealed"
                      style={{ padding: '16px 20px', border: '1px solid var(--border-color)', boxShadow: 'none' }}
                    >
                      <div className="todo-item-left">
                        <label className="todo-checkbox">
                          <input
                            type="checkbox"
                            checked={todo.completed || todo.status === "completed"}
                            onChange={() => handleToggleTodo(todo)}
                          />
                          <span className="checkmark" />
                        </label>
                        <div className="todo-item-info">
                          <p className="todo-item-title" style={{ fontSize: '0.9rem' }}>
                            {todo.title}
                          </p>
                          {todo.description && (
                            <p className="todo-item-description" style={{ fontSize: '0.75rem' }}>
                              {todo.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <FiChevronRight style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    </div>
                  ))
                )}
              </div>

              {totalCount > 4 && (
                <Link
                  to="/todos"
                  className="btn btn-secondary"
                  style={{ textDecoration: 'none', fontSize: '0.8rem', width: '100%', padding: '10px', marginTop: '16px', borderRadius: 'var(--border-radius-sm)' }}
                >
                  <span>View remaining tasks</span>
                  <FiArrowRight style={{ width: '14px', height: '14px' }} />
                </Link>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default Dashboard;
