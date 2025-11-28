import React, { useEffect, useState, useRef } from 'react';
import Header from './header';
import AdminNavbar from './navbar';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../CSS/profileSetting.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:3000';

export default function ProfileSettings() {
  const previewRef = useRef(null); // track blob URL so we can revoke it
  const token = localStorage.getItem('authToken');
  const nav = useNavigate();

  const [user, setUser] = useState({ id: '', name: '', email: '', profileImage: '' });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  // Change password state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!token) return nav('/login');
    // Decode token to prefill user email/id
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      setUser((u) => ({ ...u, id: payload.sub, email: payload.email || '' }));
      if (payload.email) setEmail(payload.email);
    } catch (e) {}
    // load full profile
    fetchProfile();
    // cleanup any created blob URL on unmount
    return () => {
      if (previewRef.current && String(previewRef.current).startsWith('blob:')) {
        URL.revokeObjectURL(previewRef.current);
      }
    };
    // eslint-disable-next-line
  }, []);

  async function fetchProfile() {
    try {
      const res = await fetch('http://localhost:3000/auth/profile', {
        headers: { Authorization: 'Bearer ' + token },
      });
      if (!res.ok) return;
      const data = await res.json();
      setUser((u) => ({ ...u, ...data }));
      setName(data.name || '');
      setEmail(data.email || '');
      // ensure returned profileImage is an absolute URL
      let img = data.profileImage || null;
      if (img && !/^https?:\/\//i.test(img)) {
        img = API.replace(/\/+$/,'') + '/' + String(img).replace(/^\/+/, '');
      }
      setPreview(img);
    } catch (err) {
      console.error(err);
    }
  }

  function onFileSelected(e) {
    const f = e.target.files[0];
    setFile(f);
    if (f) {
      // revoke previous blob url if any
      if (previewRef.current && String(previewRef.current).startsWith('blob:')) {
        URL.revokeObjectURL(previewRef.current);
      }
      const url = URL.createObjectURL(f);
      previewRef.current = url;
      setPreview(url);
    } else {
      if (previewRef.current && String(previewRef.current).startsWith('blob:')) {
        URL.revokeObjectURL(previewRef.current);
      }
      previewRef.current = null;
      // restore server image (already normalized in fetchProfile)
      setPreview(user.profileImage || null);
    }
  }

  async function onUpdateProfile(e) {
    e && e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('name', name);
      fd.append('email', email);
      if (file) fd.append('profileImage', file);
      // If you want to allow password change via profile form, you could add password here.
      const res = await fetch('http://localhost:3000/auth/update-profile', {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + token },
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Failed to update profile');
      // update token if returned
      if (data.token) localStorage.setItem('authToken', data.token);
      toast.success('Profile updated');
      // refresh profile view
      fetchProfile();
    } catch (err) {
      toast.error(err.message || 'Update failed');
    } finally {
      setBusy(false);
    }
  }

  async function onChangePassword(e) {
    e && e.preventDefault();
    if (!currentPwd || !newPwd || !confirmPwd) return toast.error('Fill all password fields');
    if (newPwd !== confirmPwd) return toast.error('New password and confirm password do not match');
    setBusy(true);
    try {
      const res = await fetch('http://localhost:3000/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({ currentPassword: currentPwd, newPassword: newPwd }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Change password failed');
      toast.success('Password changed');
      // clear fields
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      // optionally update token if returned
      if (data.token) localStorage.setItem('authToken', data.token);
    } catch (err) {
      toast.error(err.message || 'Change failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <Header />
      <div className="card admin-card">
        <AdminNavbar />

        <div className="profile-grid">
          <div className="profile-card">
            <h3>Update Profile</h3>
            <form onSubmit={onUpdateProfile}>
              <div className="form-row">
                <label>Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} />
              </div>

              <div className="form-row">
                <label>Email</label>
                <input value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>

              <div className="form-row">
                <label>Profile Image</label>
                <div className="pfp-row">
                  <div className="pfp-preview">
                    {preview ? <img src={preview} alt="preview" /> : <div className="pfp-placeholder">No Image</div>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <input type="file" accept="image/*" onChange={onFileSelected} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn primary" type="submit" disabled={busy}>
                        {busy ? 'Saving...' : 'Save Profile'}
                      </button>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => {
                          setFile(null);
                          setPreview(user.profileImage || null);
                        }}
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>

          <div className="profile-card">
            <h3>Change Password</h3>
            <form onSubmit={onChangePassword}>
              <div className="form-row">
                <label>Account Email</label>
                <input value={email} readOnly />
              </div>

              <div className="form-row password-row">
                <label>Current Password</label>
                <div className="password-input">
                  <input
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    placeholder="Enter current password"
                    aria-label="Current password"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowCurrent((s) => !s)}
                    aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                    title={showCurrent ? 'Hide' : 'Show'}
                  >
                    {showCurrent ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" xmlns="http://www.w3.org/2000/svg"><path d="M3 3l18 18" strokeLinecap="round" strokeLinejoin="round"></path><path d="M10.58 10.58a3 3 0 004.24 4.24" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" xmlns="http://www.w3.org/2000/svg"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" strokeLinecap="round" strokeLinejoin="round"></path><circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round"></circle></svg>
                    )}
                  </button>
                </div>
              </div>
 
              <div className="form-row password-row">
                <label>New Password</label>
                <div className="password-input">
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="Enter new password"
                    aria-label="New password"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowNew((s) => !s)}
                    aria-label={showNew ? 'Hide new password' : 'Show new password'}
                    title={showNew ? 'Hide' : 'Show'}
                  >
                    {showNew ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" xmlns="http://www.w3.org/2000/svg"><path d="M3 3l18 18" strokeLinecap="round" strokeLinejoin="round"></path><path d="M10.58 10.58a3 3 0 004.24 4.24" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" xmlns="http://www.w3.org/2000/svg"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" strokeLinecap="round" strokeLinejoin="round"></path><circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round"></circle></svg>
                    )}
                  </button>
                </div>
              </div>
 
              <div className="form-row password-row">
                <label>Confirm New Password</label>
                <div className="password-input">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Confirm new password"
                    aria-label="Confirm new password"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirm((s) => !s)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    title={showConfirm ? 'Hide' : 'Show'}
                  >
                    {showConfirm ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" xmlns="http://www.w3.org/2000/svg"><path d="M3 3l18 18" strokeLinecap="round" strokeLinejoin="round"></path><path d="M10.58 10.58a3 3 0 004.24 4.24" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" xmlns="http://www.w3.org/2000/svg"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" strokeLinecap="round" strokeLinejoin="round"></path><circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round"></circle></svg>
                    )}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn primary" disabled={busy}>
                  {busy ? 'Updating...' : 'Change Password'}
                </button>
                <button type="button" className="btn" onClick={() => { setCurrentPwd(''); setNewPwd(''); setConfirmPwd(''); }}>
                  Reset
                </button>
              </div>
            </form>
          </div>
        </div>

        <ToastContainer />
      </div>
    </div>
  );
}