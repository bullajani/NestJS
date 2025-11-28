import React from 'react';
import AdminNavbar from './navbar';

export default function Layout({ children }) {
  return (
    <div className="App with-sidebar">
      <AdminNavbar />
      <main>
        {children}
      </main>
    </div>
  );
}