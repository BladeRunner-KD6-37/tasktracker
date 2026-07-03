import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FiMenu, FiX, FiLogOut, FiLayout, FiCheckSquare, FiUser } from 'react-icons/fi';

const AuthLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-[#030712] text-slate-100">
      {/* Sticky Premium Navbar */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
                <FiCheckSquare className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent group-hover:from-indigo-100 transition-colors">
                Task Tracker
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-1">
              <Link
                to="/"
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                  isActive('/')
                    ? 'bg-slate-900 text-white shadow-sm border border-slate-800'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
                }`}
              >
                <FiLayout className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              <Link
                to="/todos"
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                  isActive('/todos')
                    ? 'bg-slate-900 text-white shadow-sm border border-slate-800'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
                }`}
              >
                <FiCheckSquare className="w-4 h-4" />
                <span>My Todos</span>
              </Link>
            </nav>

            {/* User Profile & Logout */}
            <div className="hidden md:flex items-center space-x-4">
              <div className="flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-slate-900/50 border border-slate-900">
                <div className="w-6.5 h-6.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                  <FiUser className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <span className="text-xs font-semibold text-slate-300">{user?.name || 'User'}</span>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm flex items-center space-x-1.5 hover:border-rose-500/35 hover:text-rose-400"
              >
                <FiLogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-900 focus:outline-none transition-colors border border-transparent hover:border-slate-800"
              >
                {mobileMenuOpen ? <FiX className="h-5.5 w-5.5" /> : <FiMenu className="h-5.5 w-5.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-950 border-b border-slate-900 py-3 px-4 space-y-2 animate-fade-in">
            <Link
              to="/"
              className={`flex items-center space-x-2 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                isActive('/') ? 'bg-slate-900 text-white' : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-100'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <FiLayout className="w-4.5 h-4.5" />
              <span>Dashboard</span>
            </Link>
            <Link
              to="/todos"
              className={`flex items-center space-x-2 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                isActive('/todos') ? 'bg-slate-900 text-white' : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-100'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <FiCheckSquare className="w-4.5 h-4.5" />
              <span>My Todos</span>
            </Link>
            
            <div className="pt-3 border-t border-slate-900 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-full bg-indigo-500/20 flex items-center justify-center">
                  <FiUser className="w-4 h-4 text-indigo-400" />
                </div>
                <span className="text-xs font-semibold text-slate-300">{user?.name || 'User'}</span>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white flex items-center space-x-1.5 transition-all"
              >
                <FiLogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Task Tracker. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default AuthLayout;
