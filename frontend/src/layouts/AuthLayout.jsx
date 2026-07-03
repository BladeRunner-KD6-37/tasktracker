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
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Sticky Premium Navbar */}
      <header className="app-navbar">
        <div className="nav-container">
          
          {/* Logo */}
          <Link to="/" className="nav-logo">
            <div className="nav-logo-icon">
              <FiCheckSquare style={{ width: '18px', height: '18px' }} />
            </div>
            <span>Task Tracker</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="nav-links">
            <Link
              to="/"
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
            >
              <FiLayout style={{ width: '15px', height: '15px' }} />
              <span>Dashboard</span>
            </Link>
            <Link
              to="/todos"
              className={`nav-link ${isActive('/todos') ? 'active' : ''}`}
            >
              <FiCheckSquare style={{ width: '15px', height: '15px' }} />
              <span>My Todos</span>
            </Link>
          </nav>

          {/* User Profile & Logout */}
          <div className="nav-user-panel">
            <div className="nav-user-badge">
              <FiUser style={{ width: '13px', height: '13px' }} />
              <span>{user?.name || 'User'}</span>
            </div>
            <button
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.8rem' }}
            >
              <FiLogOut style={{ width: '13px', height: '13px' }} />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <FiX style={{ width: '22px', height: '22px' }} /> : <FiMenu style={{ width: '22px', height: '22px' }} />}
          </button>
        </div>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <div className="mobile-menu-drawer">
            <Link
              to="/"
              className={`mobile-nav-link ${isActive('/') ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <FiLayout style={{ width: '16px', height: '16px' }} />
              <span>Dashboard</span>
            </Link>
            <Link
              to="/todos"
              className={`mobile-nav-link ${isActive('/todos') ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <FiCheckSquare style={{ width: '16px', height: '16px' }} />
              <span>My Todos</span>
            </Link>
            
            <div className="mobile-user-panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 600 }}>
                <FiUser style={{ width: '15px', height: '15px' }} />
                <span>{user?.name || 'User'}</span>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="btn btn-danger"
                style={{ padding: '8px 16px', fontSize: '0.75rem' }}
              >
                <FiLogOut style={{ width: '13px', height: '13px' }} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main style={{ flexGrow: 1, maxWidth: '1400px', width: '100%', margin: '0 auto', padding: 'var(--spacing-md) var(--spacing-md) var(--spacing-lg)' }}>
        <Outlet />
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '24px 0', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <p>&copy; {new Date().getFullYear()} Task Tracker. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default AuthLayout;
