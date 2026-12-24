import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Protects routes that require a logged-in user
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Wait until AuthContext finishes verifying any saved token
  if (loading) {
    return (
      <div className="page-center">
        <div className="spinner" aria-label="Loading" />
        <p className="muted">Checking your session...</p>
      </div>
    );
  }

  // Redirect logged-out visitors to the Login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
