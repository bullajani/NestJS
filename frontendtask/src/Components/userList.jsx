import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminNavbar from './navbar';
import '../CSS/userList.css';
import Header from './header';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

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

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const nav = useNavigate();
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    if (!token) return nav('/login');
    const p = decodeJwt(token) || {};
    if (p.role !== 'admin') return nav('/login');
    loadUsers();
    // eslint-disable-next-line
  }, []);

  async function loadUsers() {
    setMsg(null);
    setBusy(true);
    try {
      const res = await fetch('http://localhost:3000/auth/users', {
        headers: { Authorization: 'Bearer ' + token },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Failed to fetch users');
      setUsers(Array.isArray(data) ? data.filter((u) => u.role === 'user') : []);
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Load failed' });
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id) {
    setBusy(true);
    try {
      const res = await fetch(`http://localhost:3000/auth/delete/${id}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + token },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Delete failed');
      setMsg({ type: 'success', text: 'User deleted' });
      loadUsers();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Delete failed' });
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete(user) {
    toast.warn(
      <div className="delete-toast-content">
        <p>
          Are you sure you want to delete <strong>{user.name}</strong>?
        </p>
        <div className="delete-toast-actions">
          <button
            className="btn confirm-btn"
            onClick={() => {
              toast.dismiss();
              onDelete(user._id);
            }}
          >
            Confirm
          </button>
          <button
            className="btn cancel-btn"
            onClick={() => toast.dismiss()}
          >
            Cancel
          </button>
        </div>
      </div>,
      {
        position: 'top-center',
        autoClose: false,
        closeOnClick: false,
        draggable: false,
        className: 'custom-toast',
      }
    );
  }

  const filteredUsers = users.filter((u) =>
    u.name && u.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="page">
      <Header />
      <div className="card admin-card">
        <AdminNavbar />

        <div className="users-hero">
          <div className="hero-left">
            <h2>App Users</h2>
          </div>
          <div className="hero-actions" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="text"
              placeholder="Search by name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)' }}
            />
            {/* Create User button */}
            <button
              className="btn primary"
              onClick={() => nav('/create-user')}
              style={{ marginLeft: 8 }}
            >
              Create User
            </button>
          </div>
        </div>

        {msg && (
          <div
            className={msg.type === 'error' ? 'alert error' : 'alert success'}
            style={{ marginTop: 12 }}
          >
            {msg.text}
          </div>
        )}

        <div className="table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty-message">
                    No users found
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user, idx) => (
                  <tr key={user._id || idx}>
                    <td>{idx + 1}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <button
                        className="btn danger"
                        onClick={() => confirmDelete(user)}
                        style={{ marginLeft: 8 }}
                        disabled={busy}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <ToastContainer />
      </div>
    </div>
  );
}