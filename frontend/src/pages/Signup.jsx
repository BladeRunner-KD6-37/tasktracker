import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { FiUser, FiMail, FiLock, FiCheckSquare, FiAward, FiUsers } from "react-icons/fi";

const Signup = () => {
  const { signup, login } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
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
      await signup(form.name, form.email, form.password);
      // Auto‑login after successful signup
      await login(form.email, form.password);
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed. Account may already exist.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-[#030712] text-slate-100 overflow-hidden relative">
      {/* Background radial effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/10 blur-[120px] pointer-events-none" />

      {/* Left Column: Premium Branding & Feature Checklist */}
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
              Create your free
              <span className="block mt-2 bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                account today.
              </span>
            </h1>
            <p className="text-lg text-slate-400 font-medium">
              Start structuring your workflows, assigning action items, and boosting collaboration with ease.
            </p>
          </div>

          {/* Value Props Mockup Card */}
          <div className="glass-panel rounded-2xl p-6 relative overflow-hidden animate-float">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500" />
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">What's included:</h3>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <FiCheckSquare className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Unlimited Personal Todos</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Create, prioritize, schedule, and filter personal tasks instantly.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <FiUsers className="w-4 h-4 text-violet-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Interactive Team Workspaces</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Form teams, invite members, and assign items to specific owners.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="w-8 h-8 rounded-lg bg-pink-500/10 border border-pink-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <FiAward className="w-4 h-4 text-pink-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Realtime Progress Tracking</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Visually track task completion rates and analytics on your dashboard.</p>
                </div>
              </div>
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
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Create account</h2>
            <p className="text-slate-400 font-medium">Join us and start tracking your productivity</p>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <FiUser className="w-4 h-4" />
                </span>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="John Doe"
                  value={form.name}
                  onChange={handleChange}
                  className="pl-10"
                />
              </div>
            </div>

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
                  minLength={6}
                  placeholder="•••••••• (Min 6 chars)"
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
              {loading ? <LoadingSpinner /> : "Register & Log In"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 font-medium">
            Already have an account?{" "}
            <a href="/login" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
              Log In
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
