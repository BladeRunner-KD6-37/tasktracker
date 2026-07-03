import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { FiMail, FiLock, FiCheckSquare, FiTrendingUp, FiLayers } from "react-icons/fi";

const Login = () => {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-[#030712] text-slate-100 overflow-hidden relative">
      {/* Background radial effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/10 blur-[120px] pointer-events-none" />

      {/* Left Column: Premium Branding & Live Preview Mockup */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative border-r border-slate-900 bg-slate-950/40 backdrop-blur-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <FiCheckSquare className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
            Task Tracker
          </span>
        </div>

        <div className="my-auto space-y-8 max-w-lg">
          <div className="space-y-4">
            <h1 className="text-5xl font-black tracking-tight leading-tight text-white">
              Simplify your workflow.
              <span className="block mt-2 bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                Organize with style.
              </span>
            </h1>
            <p className="text-lg text-slate-400 font-medium">
              Join thousands of students and professionals managing their schedules, tasks, and teams in one beautiful dashboard.
            </p>
          </div>

          {/* App Preview Mockup Card */}
          <div className="glass-panel rounded-2xl p-6 relative overflow-hidden animate-float">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500" />
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <FiLayers className="text-indigo-400" />
                <span className="text-sm font-semibold text-slate-300">My Workspace</span>
              </div>
              <span className="badge badge-priority-high">Sprint 1</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-slate-800/60">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 rounded-md bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />
                  </div>
                  <span className="text-sm text-slate-200 font-medium line-through opacity-60">Overhaul core dashboard UI</span>
                </div>
                <span className="text-xs text-emerald-400 font-bold uppercase">Done</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 rounded-md border border-slate-700" />
                  <span className="text-sm text-slate-200 font-semibold">Integrate personal todo APIs</span>
                </div>
                <span className="text-xs text-indigo-400 font-bold uppercase">Active</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-800/40 opacity-70">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 rounded-md border border-slate-800" />
                  <span className="text-sm text-slate-400 font-medium">Refactor state transitions</span>
                </div>
                <span className="text-xs text-slate-500 font-bold uppercase">Pending</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-800/60">
              <div className="flex items-center space-x-1.5">
                <FiTrendingUp className="text-emerald-500" />
                <span>Completion rate: 67%</span>
              </div>
              <span>3 tasks remaining</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} Task Tracker Internship. Built with MERN & Tailwind.
        </p>
      </div>

      {/* Right Column: Form Container */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 md:p-20 relative">
        <div className="w-full max-w-md space-y-8 animate-slide-up">
          {/* Mobile logo header */}
          <div className="lg:hidden text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/20">
              <FiCheckSquare className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-black text-white">Task Tracker</h1>
            <p className="text-sm text-slate-400">Organize your work with ultimate style.</p>
          </div>

          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Welcome back</h2>
            <p className="text-slate-400 font-medium">Enter your credentials to access your dashboard</p>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <FiMail className="w-4 h-4" />
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <FiLock className="w-4 h-4" />
                </span>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  className="pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn btn-primary py-3 rounded-xl flex items-center justify-center font-bold text-sm tracking-wide mt-2"
            >
              {loading ? <LoadingSpinner /> : "Log In to Workspace"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 font-medium">
            Don't have an account yet?{" "}
            <a href="/signup" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
              Create Account
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
