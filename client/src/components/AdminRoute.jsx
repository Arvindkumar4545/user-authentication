import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Protects routes that require BOTH login AND the "admin" role
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-center">
        <div className="spinner" aria-label="Loading" />
        <p className="muted">Checking permissions...</p>
      </div>
    );
  }

  // Logged-out users go to Login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Logged-in non-admin users see a clear Access Denied screen
  if (user.role !== "admin") {
    return (
      <div className="page-center">
        <div className="card status-card">
          <span className="badge badge-danger">403 Forbidden</span>
          <h1>Access Denied</h1>
          <p className="muted">
            This page is restricted to administrators. Your current role is{" "}
            <strong>{user.role}</strong>.
          </p>
          <Link to="/dashboard" className="btn btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
};

export default AdminRoute;
