import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./header"; 
import AdminNavbar from "./navbar";
import "../CSS/adminList.css";

function decodeJwt(token) {
  try {
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length < 2) return null;
    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const pad = base64.length % 4;
    if (pad) base64 += "=".repeat(4 - pad);
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export default function AdminList() {
  const [admins, setAdmins] = useState([]);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const nav = useNavigate();
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    if (!token) return nav("/login");
    const p = decodeJwt(token) || {};
    if (p.role !== "admin") return nav("/login");
    loadAdmins();
  }, []);

  async function loadAdmins() {
    setMsg(null);
    setBusy(true);
    try {
      const res = await fetch("http://localhost:3000/auth/users", {
        headers: { Authorization: "Bearer " + token },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to fetch users");
      setAdmins(
        Array.isArray(data) ? data.filter((u) => u.role === "admin") : []
      );
    } catch (err) {
      setMsg({ type: "error", text: err.message || "Load failed" });
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id) {
    setBusy(true);
    try {
      const res = await fetch(`http://localhost:3000/auth/delete/${id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Delete failed");
      setMsg({ type: "success", text: "Admin deleted" });
      loadAdmins();
    } catch (err) {
      setMsg({ type: "error", text: err.message || "Delete failed" });
    } finally {
      setBusy(false);
      setConfirmId(null);
    }
  }

  const filteredAdmins = admins.filter(
    (u) => u.name && u.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="page">
      <Header />
      <div className="page-content">
        <div className="table-container">
          <AdminNavbar />
          <div className="users-hero">
            <div className="hero-left">
              <h2>Admin Users</h2>
            </div>
            <div className="hero-actions">
              <input
                type="text"
                placeholder="Search by name..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button
                className="btn primary"
                onClick={() => nav("/admin/create")}
              >
                Create Admin
              </button>
            </div>
          </div>

          {msg && (
            <div
              className={msg.type === "error" ? "alert error" : "alert success"}
            >
              {msg.text}
            </div>
          )}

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
              {filteredAdmins.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty-message">
                    No admins found
                  </td>
                </tr>
              ) : (
                filteredAdmins.map((u, idx) => (
                  <tr key={u._id}>
                    <td>{idx + 1}</td>
                    <td>{u.name || "—"}</td>
                    <td>{u.email}</td>
                    <td>
                      <button
                        className="btn danger"
                        onClick={() => setConfirmId(u._id)}
                        disabled={busy}
                      >
                        Delete
                      </button>
                      {confirmId === u._id && (
                        <div className="toast-container">
                          <div className="toast-notification">
                            <div className="toast-content">
                              <span className="toast-icon">⚠️</span>
                              <p className="toast-message">
                                Are you sure you want to delete this admin?
                              </p>
                            </div>
                            <div className="toast-actions">
                              <button
                                className="btn danger"
                                onClick={() => onDelete(u._id)}
                                disabled={busy}
                              >
                                Confirm
                              </button>
                              <button
                                className="btn"
                                onClick={() => setConfirmId(null)}
                                disabled={busy}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

<style>{`
  .page-content {
    padding-top: 80px; /* ✅ Push content below fixed header */
  }
  .toast-container {
    position: absolute;
    background: #fff;
    border: 1px solid #e5e7eb;
    box-shadow: 0 4px 16px rgba(0,0,0,0.10);
    border-radius: 8px;
    padding: 14px 18px;
    z-index: 10;
    display: flex;
    gap: 10px;
    align-items: center;
    left: 50%;
    transform: translateX(-50%);
    margin-top: 6px;
  }
  @media (max-width: 600px) {
    .toast-container { left: 0; right: 0; transform:none; }
  }
`}</style>;
