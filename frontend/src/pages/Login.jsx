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
    <div className="auth-page">
      {/* Left Column: Premium Branding Column (Desktop Only) */}
      <div className="auth-sidebar">
        <div className="auth-sidebar-pattern" />
        
        <div className="auth-sidebar-header">
          <FiCheckSquare style={{ width: '22px', height: '22px' }} />
          <span>Task Tracker</span>
        </div>

        <div className="auth-sidebar-body">
          <h1 style={{ fontWeight: 800 }}>
            Simplify your workflow.
            <span style={{ display: 'block', marginTop: '12px', color: 'var(--accent-color)' }}>
              Organize with style.
            </span>
          </h1>
          <p>
            Join thousands of students and professionals managing their schedules, tasks, and teams in one beautiful dashboard.
          </p>
        </div>

        <p style={{ fontSize: '0.75rem', color: 'rgba(244,233,225,0.4)', fontWeight: 600 }}>
          &copy; {new Date().getFullYear()} Task Tracker Internship Assignment. Built with Node, React & CSS.
        </p>
      </div>

      {/* Right Column: Form Container */}
      <div className="auth-form-container">
        <div className="auth-form-card">
          
          {/* Mobile logo header (displayed on mobile viewports only) */}
          <div className="mobile-only" style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--text-main)', color: 'var(--bg-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <FiCheckSquare style={{ width: '24px', height: '24px' }} />
            </div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Task Tracker</h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>Organize your work with ultimate style.</p>
          </div>

          <div className="auth-form-header">
            <h2 className="auth-form-title">Welcome back</h2>
            <p className="auth-form-subtitle">Enter your credentials to access your dashboard</p>
          </div>

          {error && (
            <div className="auth-error-banner">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', top: '50%', left: '16px', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                  <FiMail style={{ width: '16px', height: '16px' }} />
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                  className="form-input"
                  style={{ paddingLeft: '46px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', top: '50%', left: '16px', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                  <FiLock style={{ width: '16px', height: '16px' }} />
                </span>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  className="form-input"
                  style={{ paddingLeft: '46px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', borderRadius: 'var(--border-radius-sm)', marginTop: '8px' }}
            >
              {loading ? <LoadingSpinner /> : "Log In to Workspace"}
            </button>
          </form>

          <p className="auth-form-subtitle" style={{ textAlign: 'center', marginTop: '24px' }}>
            Don't have an account yet?{" "}
            <a href="/signup">
              Create Account
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
