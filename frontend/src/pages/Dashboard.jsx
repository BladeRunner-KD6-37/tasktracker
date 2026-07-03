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
      // Toggle completed state
      const isCompleted = !(todo.completed || todo.status === 'completed');
      const updated = await updateTodo(todo._id || todo.id, { completed: isCompleted });
      
      setTodos((prev) =>
        prev.map((t) => ((t._id === todo._id || t.id === todo.id) ? updated : t))
      );
    } catch (err) {
      console.error("Failed to toggle todo status", err);
    }
  };

  // Get dynamic greeting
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
    <div className="space-y-12 animate-fade-in">
      {/* Dynamic Welcome Banner */}
      <div className="relative glass-panel rounded-3xl p-8 sm:p-10 overflow-hidden bg-gradient-to-r from-slate-900 via-slate-900/80 to-indigo-950/20 border border-slate-900">
        <div className="absolute top-0 right-0 w-[300px] h-[300px] rounded-full bg-indigo-500/5 blur-[80px] pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="space-y-3.5">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              {getGreeting()}, <span className="text-indigo-400">{user?.name || "Productive User"}!</span> 🚀
            </h1>
            <p className="text-slate-400 font-medium text-sm sm:text-base">
              Ready to win the day? You have <span className="text-indigo-300 font-bold">{pendingCount} pending</span> tasks on your list.
            </p>
          </div>
          <Link
            to="/todos"
            className="btn btn-primary self-start md:self-auto py-2.5 px-5 rounded-xl shadow-lg flex items-center space-x-2"
          >
            <span>Manage All Todos</span>
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Column 1 & 2: Stats & Quick Actions */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Stats Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div className="glass-panel-interactive rounded-2xl p-6 flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <FiCheckSquare className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Items</p>
                  <p className="text-2xl font-black text-white mt-0.5">{totalCount}</p>
                </div>
              </div>

              <div className="glass-panel-interactive rounded-2xl p-6 flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <FiActivity className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed</p>
                  <p className="text-2xl font-black text-white mt-0.5">{completedCount}</p>
                </div>
              </div>

              <div className="glass-panel-interactive rounded-2xl p-6 flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <FiClock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending</p>
                  <p className="text-2xl font-black text-white mt-0.5">{pendingCount}</p>
                </div>
              </div>
            </div>

            {/* Quick Add Form Widget */}
            <div className="glass-panel rounded-2xl p-8 border border-slate-900 relative">
              <h3 className="text-base font-bold text-slate-300 mb-5 flex items-center space-x-2">
                <FiPlus className="text-indigo-400" />
                <span>Quick Add Task</span>
              </h3>
              <form onSubmit={handleQuickAdd} className="flex gap-3">
                <input
                  type="text"
                  placeholder="What needs to be done next?"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  className="flex-grow bg-slate-950/60 border-slate-800 focus:border-indigo-500 placeholder-slate-600 rounded-xl"
                  required
                />
                <button
                  type="submit"
                  disabled={adding || !quickTitle.trim()}
                  className="btn btn-primary rounded-xl px-5 flex items-center justify-center whitespace-nowrap"
                >
                  {adding ? <LoadingSpinner /> : "Add Todo"}
                </button>
              </form>
            </div>

            {/* Completion Progress Display */}
            <div className="glass-panel rounded-2xl p-8 border border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-8">
              <div className="space-y-3.5 text-center sm:text-left">
                <h3 className="text-lg font-bold text-white flex items-center justify-center sm:justify-start space-x-2">
                  <FiTrendingUp className="text-indigo-400" />
                  <span>Completion Rate</span>
                </h3>
                <p className="text-slate-400 text-sm font-medium">
                  Keep checking off tasks to hit a perfect score this week.
                </p>
              </div>

              {/* Progress Bar & Percentage */}
              <div className="flex items-center space-x-4 w-full sm:w-auto flex-grow max-w-md justify-end">
                <span className="text-2xl font-black text-indigo-400 whitespace-nowrap">
                  {completionPercentage}%
                </span>
                <div className="w-full bg-slate-950 border border-slate-900 rounded-full h-3 relative overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-violet-500 h-full rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Column 3: Today's Focus Preview */}
          <div className="glass-panel rounded-2xl p-8 border border-slate-900 flex flex-col h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-bold text-slate-300">Today's Focus</h3>
              <span className="badge badge-priority-high font-extrabold text-[10px]">
                {pendingTasksPreview.length} Active
              </span>
            </div>

            <div className="flex-grow space-y-5">
              {pendingTasksPreview.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500">
                  <div className="w-14 h-14 rounded-2xl bg-slate-950 flex items-center justify-center border border-slate-900 mb-3">
                    <FiCheckSquare className="w-6 h-6 text-slate-600" />
                  </div>
                  <h4 className="text-slate-400 font-bold text-sm">All caught up!</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    No active pending tasks. Add a quick task to kickstart your work.
                  </p>
                </div>
              ) : (
                pendingTasksPreview.map((todo) => (
                  <div
                    key={todo._id || todo.id}
                    className="p-5 rounded-xl bg-slate-950/40 border border-slate-900 hover:border-slate-800/80 flex items-center justify-between gap-5 group transition-all"
                  >
                    <div className="flex items-center space-x-3.5 min-w-0">
                      <label className="todo-checkbox flex-shrink-0">
                        <input
                          type="checkbox"
                          checked={todo.completed || todo.status === "completed"}
                          onChange={() => handleToggleTodo(todo)}
                        />
                        <span className="checkmark" />
                      </label>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-200 truncate group-hover:text-white">
                          {todo.title}
                        </p>
                        {todo.description && (
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {todo.description}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <FiChevronRight className="w-4 h-4 text-slate-700 group-hover:text-slate-400 transition-colors" />
                  </div>
                ))
              )}
            </div>

            {totalCount > 4 && (
              <Link
                to="/todos"
                className="mt-6 pt-4 border-t border-slate-900 text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center justify-center space-x-1.5 transition-colors self-center w-full"
              >
                <span>View remaining tasks</span>
                <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

        </div>
      )}
    </div>
  );
};

export default Dashboard;
