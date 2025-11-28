import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import Signup from './Components/signup.jsx';
import Login from './Components/login.jsx';
import Admin from './Components/admin.jsx';
import UsersList from './Components/userList.jsx';
import AdminRegister from './Components/registerUsers.jsx';
import AdminList from './Components/adminList.jsx';
import ProfileSettings from './Components/profileSetting.jsx';
import CreateUser from './Components/createUser.jsx';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="App">
       
        <main style={{ padding: 12 }}>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
           
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/userList" element={<UsersList />} />
             <Route path="/adminList" element={<AdminList />} />
            <Route path="/admin/create" element={<AdminRegister />} />
            <Route path="/profile" element={<ProfileSettings />} />
            <Route path="/create-user" element={<CreateUser />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
