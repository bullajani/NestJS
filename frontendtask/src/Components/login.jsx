import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../CSS/login.css';

function decodeJwt(token) {
  try {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    if (pad) base64 += '='.repeat(4 - pad);
    const json = atob(base64);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setMsg(null);
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return setMsg({ type: 'error', text: 'Valid email required' });
    if (!password) return setMsg({ type: 'error', text: 'Password required' });
    setBusy(true);
    try {
      const res = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Login failed');

      // Store token
      localStorage.setItem('authToken', data.token);

      // Decode token payload and read role
      const payload = decodeJwt(data.token);
      const role = (data.role) || (payload && payload.role) || null;

      // Optional: Persist role for quick checks
      if (role) localStorage.setItem('authRole', role);

      setMsg({ type: 'success', text: 'Login successful' });

      // Redirect all authenticated users to the app (e.g., dashboard)
      setTimeout(() => {
        nav('/admin'); // Redirect to a common route for all users
      }, 250);
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Login failed' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h2 className="login-title">Welcome Back</h2>
        <p className="login-subtitle">Sign in to access your account</p>

        <form onSubmit={onSubmit} className="login-form">
          <label className="login-form-row">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="login-input"
            />
          </label>

          <label className="login-form-row">
            <span>Password</span>
            <div className="password-field">
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                className="login-input"
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M10.58 10.58a3 3 0 104.84 4.84" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>
          </label>

          <div className="login-actions">
            <button type="submit" className="btn primary login-btn" disabled={busy}>
              {busy ? 'Signing in...' : 'Sign in'}
            </button>
            <p>Don't have an account yet?</p>
            <button type="button" className="btn link" onClick={() => nav('/signup')}>
              Create account
            </button>
          </div>
        </form>

        {msg && <div className={`alert ${msg.type === 'error' ? 'error' : 'success'}`}>{msg.text}</div>}
      </div>
    </div>
  );
}