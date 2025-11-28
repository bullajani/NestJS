import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../CSS/signup.css';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  function validate() {
    if (!name.trim()) return 'Name is required';
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) return 'Valid email required';
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (password !== confirm) return 'Passwords do not match';
    return null;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMsg(null);
    const v = validate();
    if (v) return setMsg({ type: 'error', text: v });
    setBusy(true);

    try {
      const res = await fetch('http://localhost:3000/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role: 'user' }),
      });

      const data = await res.json().catch(() => ({}));
      console.log('signup response', res.status, data); // debug

      if (!res.ok) throw new Error(data.message || JSON.stringify(data) || 'Signup failed');

      // If backend returns a token, save it and go to dashboard
      if (data.token) {
        localStorage.setItem('authToken', data.token);
        nav('/dashboard');
        return;
      }

      // Backend didn't return a token — signup succeeded, redirect to login
      setMsg({ type: 'success', text: 'Account created — please log in.' });
      setName(''); setEmail(''); setPassword(''); setConfirm('');
      // give user a moment to read message then navigate:
      setTimeout(() => nav('/login'), 800);

    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Signup failed' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="signup-page">
      <div className="signup-card">
        <h2 className="signup-title">Create an Account</h2>

        <form onSubmit={onSubmit} className="signup-form">
          <label className="signup-form-row">
            <span>Full Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="signup-input"
            />
          </label>

          <label className="signup-form-row">
            <span>Email Address</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              type="email"
              className="signup-input"
            />
          </label>

          <label className="signup-form-row">
            <span>Password</span>
            <div className="password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="signup-input"
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <i className="fas fa-eye-slash"></i> // Font Awesome icon for "Hide"
                ) : (
                  <i className="fas fa-eye"></i> // Font Awesome icon for "Show"
                )}
              </button>
            </div>
          </label>

          <label className="signup-form-row">
            <span>Confirm Password</span>
            <div className="password-field">
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat password"
                className="signup-input"
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                {showConfirm ? (
                  <i className="fas fa-eye-slash"></i> // Font Awesome icon for "Hide"
                ) : (
                  <i className="fas fa-eye"></i> // Font Awesome icon for "Show"
                )}
              </button>
            </div>
          </label>

          <div className="signup-actions">
            <button
              type="submit"
              className="btn primary signup-btn"
              disabled={busy}
            >
              
              {busy ? 'Creating...' : 'Sign Up'}
            </button>
            <p>
              Already have an account? 
              <Link to="/login" className="login-link"  >Login</Link>
            </p>

          </div>
        </form>

        {msg && (
          <div
            className={`alert ${msg.type === 'error' ? 'error' : 'success'}`}
            style={{ marginTop: 12 }}
          >
            {msg.text}
          </div>
        )}
      </div>
    </div>
  );
}