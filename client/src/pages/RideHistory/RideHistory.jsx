import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI, getUserBookings } from "../../services/api";
import { Menu, X, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "./RideHistory.css";

const RideHistory = () => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const { isDriver, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const userRes = await authAPI.getCurrentUser();
        const currUser = userRes.data.user || userRes.data;

        setUser(currUser);

        const historyRes = await getUserBookings(currUser._id);
        setRides(historyRes.data.history || []);
      } catch (err) {
        console.error("History error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const userActions = [
    { label: "Search Rides", path: "/user/search-rides" },
    { label: "My Bookings", path: "/user/bookings" },
    { label: "Ride History", path: "/user/ride-history" },
  ];

  const driverActions = [
    { label: "My Rides", path: "/driver/rides" },
    { label: "Post Ride", path: "/driver/post-ride" },
    { label: "View Bookings", path: "/driver/bookings" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) return <p className="loading-text">Loading ride history...</p>;

  return (
    <div className="dashboard-container">
      {/* ---------- Topbar ---------- */}
      <div className="dashboard-topbar">
        <div className="menu-icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </div>

        <h1 className="app-title">CommuteConnect</h1>

        <div className="user-dropdown">
          <span
            className="user-name clickable"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            {user?.name}
          </span>

          {showDropdown && (
            <div className="logout-dropdown">
              <p className="user-email">{user?.email}</p>

              <button
                className="logout-btn"
                onClick={() => navigate("/dashboard")}
                style={{ background: "#2563eb", marginBottom: "8px" }}
              >
                <LayoutDashboard size={16} />
                Dashboard
              </button>

              <button className="logout-btn" onClick={handleLogout}>
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ---------- Sidebar ---------- */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
        <h2>{isDriver ? "Driver Menu" : "User Menu"}</h2>

        <div className="sidebar-actions">
          {(isDriver ? driverActions : userActions).map((item, i) => (
            <button
              key={i}
              className="sidebar-btn"
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </aside>

      {/* ---------- MAIN CONTENT ---------- */}
      <main className="dashboard-main">
        <div className="ridehistory-section">
          <div className="ridehistory-header">
            <h2>📘 Ride History</h2>
            <p className="welcome-text">
              Here are all your completed rides, {user?.name} 👋
            </p>
          </div>

          <div className="history-container">
            {rides.length === 0 ? (
              <p className="no-results">No completed rides yet.</p>
            ) : (
              rides.map((ride) => (
                <div key={ride._id} className="history-card">
                  <h3>
                    {ride.startLocation} ➜ {ride.destination}
                  </h3>
                  <p>
                    <strong>Date:</strong> {ride.date}
                  </p>
                  <p>
                    <strong>Fare:</strong> ₹{ride.fare}
                  </p>
                  <p>
                    <strong>Status:</strong> Completed
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default RideHistory;
