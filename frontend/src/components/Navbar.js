import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const renderLinksForRole = () => {
    if (!user) {
      return (
        <>
          <Link className={`nav-link ${isActive('/login') ? 'active' : ''}`} to="/login">
            Sign In
          </Link>
          <Link className={`nav-link ${isActive('/register') ? 'active' : ''}`} to="/register">
            Sign Up
          </Link>
        </>
      );
    }

    if (user.role === 'ADMIN') {
      return (
        <>
          <Link className={`nav-link ${isActive('/users') ? 'active' : ''}`} to="/users">
            User Management
          </Link>
        </>
      );
    }

    if (user.role === 'LIBRARIAN') {
      return (
        <>
          <Link className={`nav-link ${isActive('/books') ? 'active' : ''}`} to="/books">
            Book Management
          </Link>
          <Link className={`nav-link ${isActive('/borrow-approvals') ? 'active' : ''}`} to="/borrow-approvals">
            Borrow Approvals
          </Link>
          <Link className={`nav-link ${isActive('/borrow-stats') ? 'active' : ''}`} to="/borrow-stats">
            Borrowing Stats
          </Link>
        </>
      );
    }

    return (
      <>
        <Link className={`nav-link ${isActive('/books') ? 'active' : ''}`} to="/books">
          Browse Books
        </Link>
        <Link className={`nav-link ${isActive('/borrow-records') ? 'active' : ''}`} to="/borrow-records">
          Borrowing History
        </Link>
      </>
    );
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">📚 Library Management System</div>
        <div className="navbar-links">
          {renderLinksForRole()}
          {user ? (
            <>
              <span className="nav-user">{user.name}（{roleLabel(user.role)}）</span>
              <button className="btn btn-secondary" onClick={onLogout}>
                Sign Out
              </button>
            </>
          ) : null}
        </div>
      </div>
    </nav>
  );
};

const roleLabel = (role) => {
  switch (role) {
    case 'ADMIN':
      return 'System Administrator';
    case 'LIBRARIAN':
      return 'Librarian';
    case 'USER':
      return 'Reader';
  }
};

export default Navbar;

