import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Format an ISO date string into a readable date
const formatDate = (dateValue) => {
  if (!dateValue) return "—";
  return new Date(dateValue).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// Format the token expiry timestamp into a readable local time
const formatExpiryTime = (expiryMs) => {
  if (!expiryMs) return "1 hour after login";
  return new Date(expiryMs).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const Dashboard = () => {
  const { user, tokenExpiresAt, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout("");
    navigate("/login");
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Hello, {user.name}</h1>
          <p className="muted">
            You are signed in with a verified JSON Web Token (JWT).
          </p>
        </div>

        <button type="button" onClick={handleLogout} className="btn btn-outline">
          Log out
        </button>
      </div>

      <div className="card profile-card">
        <div className="profile-grid">
          <div className="info-item">
            <span className="info-label">Full Name</span>
            <span className="info-value">{user.name}</span>
          </div>

          <div className="info-item">
            <span className="info-label">Email Address</span>
            <span className="info-value">{user.email}</span>
          </div>

          <div className="info-item">
            <span className="info-label">Account Role</span>
            <span>
              <span
                className={`badge ${
                  user.role === "admin" ? "badge-admin" : "badge-user"
                }`}
              >
                {user.role}
              </span>
            </span>
          </div>

          <div className="info-item">
            <span className="info-label">Join Date</span>
            <span className="info-value">{formatDate(user.createdAt)}</span>
          </div>
        </div>

        <div className="session-note">
          <span>
            Session expires at <strong>{formatExpiryTime(tokenExpiresAt)}</strong>{" "}
            (1-hour JWT lifetime).
          </span>
        </div>
      </div>

      {/* Extra quick-action card shown only to admins */}
      {user.role === "admin" && (
        <div className="card admin-banner">
          <div>
            <h2>Admin Access Enabled</h2>
            <p className="muted">
              View all registered users from the protected admin endpoint.
            </p>
          </div>
          <Link to="/admin" className="btn btn-primary">
            Open Admin Panel
          </Link>
        </div>
      )}
    </section>
  );
};

export default Dashboard;
