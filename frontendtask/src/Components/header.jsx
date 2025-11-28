import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import '../CSS/header.css';

function decodeJwt(token) {
  try {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    if (pad) base64 += '='.repeat(4 - pad);
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export default function Header() {
  const nav = useNavigate();
  const token = localStorage.getItem('authToken');
  const [user, setUser] = useState(() => decodeJwt(token) || {});
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef();

  useEffect(() => {
    if (!token) return nav('/login');
    const decoded = JSON.parse(atob(token.split('.')[1]));
    setUser(decoded || {});
  }, [token]);

  // Function to handle profile image URL formatting
  const getProfileImageUrl = (imagePath) => {
    if (!imagePath) return '/default-avatar.png'; // Fallback to default avatar
    if (imagePath.startsWith('http')) return imagePath; // Absolute URL
    return `http://localhost:3000${imagePath}`; // Relative URL
  };

  const profileImageUrl = getProfileImageUrl(user.profileImage);

  function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authRole');
    nav('/login');
  }

  function gotoProfile() {
    setMenuOpen(false);
    nav('/profile');
  }

  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setMenuOpen(false);
    }
    if (menuOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  return (
    <header className="main-header">
      <div className="brand">My App</div>
      
      <div className="header-right">
        <button 
          className="profile-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
        >
          <div className="avatar">
            <img
              src={profileImageUrl}
              alt="Profile Avatar"
              className="avatar-img"
            />
          </div>
          <div className="profile-meta">
            <div className="user-name">{user?.name}</div>
            <div className="user-email">{user?.email}</div>
          </div>
        </button>

        {menuOpen && (
          <div className={`profile-menu ${menuOpen ? 'open' : ''}`} ref={menuRef}>
            <div className="profile-menu-header">
              <div className="profile-menu-name">{user?.name}</div>
              <div className="profile-menu-email">{user?.email}</div>
            </div>
            
            <div className="profile-menu-items">
              <a href="/profile" className="profile-menu-item">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" strokeWidth="2"/>
                  <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="currentColor" strokeWidth="2"/>
                </svg>
                Profile Settings
              </a>
              
              <div className="profile-menu-divider"></div>
              
              <button onClick={logout} className="profile-menu-item danger">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M17 16L21 12M21 12L17 8M21 12H9M9 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
