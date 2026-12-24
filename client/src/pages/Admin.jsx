import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const formatDate = (dateValue) => {
  if (!dateValue) return "—";
  return new Date(dateValue).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const Admin = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAllUsers = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get("/api/admin/users");
        setUsers(response.data.users || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load users. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAllUsers();
  }, []);

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin Panel</p>
          <h1>Registered Users</h1>
          <p className="muted">
            Fetched securely from <code>GET /api/admin/users</code> (admin role
            required).
          </p>
        </div>

        <Link to="/dashboard" className="btn btn-outline">
          Back to Dashboard
        </Link>
      </div>

      <div className="card table-card">
        <div className="table-toolbar">
          <span className="muted">
            Total accounts: <strong>{loading ? "..." : users.length}</strong>
          </span>
        </div>

        {loading && (
          <div className="state-box">
            <div className="spinner" aria-label="Loading users" />
            <p className="muted">Loading users...</p>
          </div>
        )}

        {!loading && error && (
          <div className="state-box">
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          </div>
        )}

        {!loading && !error && users.length === 0 && (
          <div className="state-box">
            <p className="muted">No users found.</p>
          </div>
        )}

        {!loading && !error && users.length > 0 && (
          <div className="table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Join Date</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr
                    key={item.id}
                    className={
                      item.id === currentUser?.id ? "highlight-row" : ""
                    }
                  >
                    <td className="font-medium">
                      {item.name}
                      {item.id === currentUser?.id && (
                        <span className="you-tag"> (you)</span>
                      )}
                    </td>
                    <td>{item.email}</td>
                    <td>
                      <span
                        className={`badge ${
                          item.role === "admin" ? "badge-admin" : "badge-user"
                        }`}
                      >
                        {item.role}
                      </span>
                    </td>
                    <td>{formatDate(item.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default Admin;
