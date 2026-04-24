import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './AuthenticatedLayout.css';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', end: true },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/send', label: 'Send', end: true },
  { to: '/history', label: 'History', end: true },
  { to: '/blockchain', label: 'Blockchain Explorer', end: true },
  { to: '/mining', label: 'Mining', end: true },
];

function AuthenticatedLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  return (
    <div className="authenticated-layout">
      <aside className="authenticated-sidebar">
        <div className="authenticated-logo">CrypMart</div>
        <nav className="authenticated-nav-links" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `authenticated-nav-link${isActive ? ' active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="authenticated-nav-link authenticated-logout-btn"
          >
            Log Out
          </button>
        </nav>
      </aside>
      <main className="authenticated-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AuthenticatedLayout;
