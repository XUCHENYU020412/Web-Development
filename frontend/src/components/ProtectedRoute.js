import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const getDefaultPath = (user) => {
  if (!user) {
    return '/login';
  }
  return user.role === 'ADMIN' ? '/users' : '/books';
};

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, token } = useContext(AuthContext);

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultPath(user)} replace />;
  }

  return children;
};

export default ProtectedRoute;
