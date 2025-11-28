import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminNavbar from './navbar';
import Header from './header';
import '../CSS/registerUser.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:3000';

export default function RegisterUsers() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    if (!token) return nav('/login');
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.role !== 'admin') return nav('/login');
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setMsg(null);
    if (!name || !email || !password)
      return setMsg({ type: 'error', text: 'All fields are required' });
    setBusy(true);
    try {
      const res = await fetch(`${API.replace(/\/$/,'')}/auth/register-admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ name, email, password }),
      });

      // helpful debug when backend returns unknown route or error
      if (res.status === 404) {
        const text = await res.text().catch(() => 'Not Found');
        throw new Error(`Endpoint not found (404): ${text}`);
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || `Registration failed (status ${res.status})`);

      // success: clear form and navigate to admin list (AdminList should fetch fresh data)
      setMsg({ type: 'success', text: 'Admin registered successfully!' });
      setName('');
      setEmail('');
      setPassword('');
      setRole('user');

      // navigate to admin list so new admin appears there
      nav('/adminList');
    } catch (err) {
      console.error('Register error:', err);
      setMsg({ type: 'error', text: err.message || 'Registration failed' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="register-page">
      <Header />
      <AdminNavbar />
      <div className="register-content-wrapper">
        <div className="register-form-card">
          <h2>Create a Admin User</h2>
          <p className="register-muted">Create a new Admin account and assign roles.</p>
          <form onSubmit={onSubmit} className="register-form-grid">
            <label className="register-form-row">
              <span>Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
              />
            </label>
            <label className="register-form-row">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label className="register-form-row">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </label>
            {/* <label className="register-form-row">
              <span>Role</span>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </label> */}
            <div className="register-form-actions">
              <button type="submit" className="register-btn register-primary" disabled={busy}>
                {busy ? 'Registering...' : 'Save'}
              </button>
            </div>
          </form>
          {msg && (
            <div className={`register-alert ${msg.type === 'error' ? 'register-error' : 'register-success'}`}>
              {msg.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
