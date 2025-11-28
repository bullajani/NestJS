import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AdminNavbar from './navbar';
import Header from './header';
import '../CSS/adminPage.css';

export default function Admin() {
  const nav = useNavigate();

  function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authRole');
    nav('/login');
  }

  return (
    <div className="page">
      <Header/>
      <AdminNavbar />
      <div className="content-wrapper">
        <div className="admin-welcome-card">
          <div className="welcome-header">
            <h2>Welcome to Admin Dashboard</h2>
            {/* <button className="btn logout-btn" onClick={logout}>
              Logout
            </button> */}
          </div>
          
          <div className="welcome-content">
            <p className="welcome-text">Manage your application users and administrators from this central dashboard.</p>
            
            <div className="quick-stats">
              <div className="stat-card">
                <span className="stat-icon">👥</span>
                <h3>Users</h3>
                <p>Manage application users</p>
              </div>
              
              <div className="stat-card">
                <span className="stat-icon">⚡</span>
                <h3>Admins</h3>
                <p>Control admin access</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}