import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import AuthContext from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BookManagementPage from './pages/BookManagementPage';
import UserManagementPage from './pages/UserManagementPage';
import BorrowApprovalPage from './pages/BorrowApprovalPage';
import BorrowStatisticsPage from './pages/BorrowStatisticsPage';
import BorrowRecordsPage from './pages/BorrowRecordsPage';
import './index.css';

const getDefaultPath = (user) => {
  if (!user) {
    return '/login';
  }
  return user.role === 'ADMIN' ? '/users' : '/books';
};

const App = () => {
  const [authInfo, setAuthInfo] = useState({ user: null, token: null });

  useEffect(() => {
    const stored = localStorage.getItem('authInfo');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.user && parsed?.token) {
          setAuthInfo(parsed);
        } else {
          localStorage.removeItem('authInfo');
        }
      } catch (error) {
        console.error('Failed to parse user info', error);
        localStorage.removeItem('authInfo');
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('authInfo');
    setAuthInfo({ user: null, token: null });
  };

  return (
    <AuthContext.Provider value={{ ...authInfo, setAuthInfo }}>
      <Router>
        <Navbar user={authInfo.user} onLogout={handleLogout} />
        <Routes>
          <Route
            path="/login"
            element={authInfo.user && authInfo.token ? <Navigate to={getDefaultPath(authInfo.user)} replace /> : <LoginPage />}
          />
          <Route
            path="/register"
            element={authInfo.user && authInfo.token ? <Navigate to={getDefaultPath(authInfo.user)} replace /> : <RegisterPage />}
          />
          <Route
            path="/books"
            element={
              <ProtectedRoute allowedRoles={['LIBRARIAN', 'USER']}>
                <BookManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/borrow-approvals"
            element={
              <ProtectedRoute allowedRoles={['LIBRARIAN']}>
                <BorrowApprovalPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/borrow-stats"
            element={
              <ProtectedRoute allowedRoles={['LIBRARIAN']}>
                <BorrowStatisticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/borrow-records"
            element={
              <ProtectedRoute allowedRoles={['USER']}>
                <BorrowRecordsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <UserManagementPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to={getDefaultPath(authInfo.user)} replace />} />
          <Route path="*" element={<Navigate to={getDefaultPath(authInfo.user)} replace />} />
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
};

export default App;

