import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface ProtectedRouteProps {
  allowedRoles?: ('USER' | 'ADMIN')[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="container" style={{ padding: '40px' }}>Завантаження...</div>;
  }

  if (!isAuthenticated || !user) {
    // Not logged in, redirect to login page
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    // Check if the user has an allowed role
    if (!allowedRoles.includes(user.role)) {
      // Role not authorized, redirect to home page
      return <Navigate to="/" replace />;
    }
  }

  // Authorized
  return <Outlet />;
};

export default ProtectedRoute;
