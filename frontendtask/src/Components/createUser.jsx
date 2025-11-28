import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './header';
import AdminNavbar from './navbar';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function CreateUser() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const token = localStorage.getItem('authToken');

  async function onCreate(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return toast.error('Name and email are required');
    setBusy(true);
    try {
      const res = await fetch('http://localhost:3000/auth/create-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Create failed');
      toast.success('User created');
      setName('');
      setEmail('');
      // go back to users list and reload to show new user
      nav('/userList');
      setTimeout(() => window.location.reload(), 200);
    } catch (err) {
      toast.error(err.message || 'Create failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <Header />
      <div className="card admin-card">
        <AdminNavbar />
        <div style={{ padding: 24 }}>
          <h2>Create User</h2>
          <form onSubmit={onCreate} style={{ marginTop: 16, maxWidth: 560 }}>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', marginBottom: 6 }}>Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input"
                placeholder="Full name"
                required
                style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)' }}
              />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', marginBottom: 6 }}>Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                className="input"
                placeholder="email@example.com"
                required
                style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)' }}
              />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn primary" disabled={busy}>
                {busy ? 'Creating...' : 'Create'}
              </button>
              <button type="button" className="btn" onClick={() => nav('/userList')} >
                Cancel
              </button>
            </div>
          </form>
        </div>
        <ToastContainer />
      </div>
    </div>
  );
}