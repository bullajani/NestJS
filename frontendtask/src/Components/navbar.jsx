import React, { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import '../CSS/navbar.css';

export default function AdminNavbar() {
  const nav = useNavigate();

  useEffect(() => {
    const app = document.querySelector('.App');
    if (app) app.classList.add('with-sidebar');
    return () => { if (app) app.classList.remove('with-sidebar'); };
  }, []);

  function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authRole');
    nav('/login');
  }

  const activeClass = ({ isActive }) => isActive ? 'sidebar-item active' : 'sidebar-item';

  return (
    <aside className="sidebar" role="navigation" aria-label="Admin sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon" aria-hidden>
          {/* simple shield icon */}
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L3 6v5c0 5 3.8 9.7 9 11 5.2-1.3 9-6 9-11V6l-9-4z" fill="#2563eb"/>
            <path d="M12 8a4 4 0 100 8 4 4 0 000-8z" fill="#fff" opacity="0.15"/>
          </svg>
        </div>
        <div className="brand-text">
          <div className="brand-title">Admin Panel</div>
          <div className="brand-sub">Management Dashboard</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/userList" className={activeClass}>
          <span className="icon" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M16 11c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM6 11c1.657 0 3-1.343 3-3S7.657 5 6 5 3 6.343 3 8s1.343 3 3 3zm0 2c-2.667 0-8 1.333-8 4v1h22v-1c0-2.667-5.333-4-8-4-1.333 0-2.667.333-4 1-1.333-.667-2.667-1-4-1z" fill="currentColor"/></svg>
          </span>
          <span className="label">App Users</span>
        </NavLink>

        <NavLink to="/adminList" className={activeClass}>
          <span className="icon" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2"/><path d="M4 20v-1a4 4 0 014-4h8a4 4 0 014 4v1" stroke="currentColor" strokeWidth="2"/></svg>
          </span>
          <span className="label">Admin Users</span>
        </NavLink>

        <NavLink to="/admin/create" className={activeClass}>
          <span className="icon" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </span>
          <span className="label">Create Admin Users</span>
        </NavLink>

        <NavLink 
          to="/profile" 
          className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
        >
          <span className="icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" 
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 20V20.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 4V4.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4 12H4.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M20 12H20.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          <span>Profile Settings</span>
        </NavLink>
      </nav>

      <div className="sidebar-spacer" />

      <div className="sidebar-logout">
        <button className="logout-btn" onClick={logout} aria-label="Logout">
          <span className="icon" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M5 19V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </span>
          <span className="label">Logout</span>
        </button>
      </div>
    </aside>
  );
}