import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../../services/api";
import { getUserBookings, cancelBooking } from "../../services/api";
import { Menu, X, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "./MyBookings.css";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const { isDriver, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    const fetchBookings = async () => {
      try {
        const userResponse = await authAPI.getCurrentUser();
        const currUser = userResponse.data.user || userResponse.data;

        setUser(currUser);

        const bookingRes = await getUserBookings(currUser._id);
        setBookings(bookingRes.data.bookings || []);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [navigate]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleCancel = async (rideId, bookingId) => {
    if (!window.confirm("Cancel this booking?")) return;

    try {
      await cancelBooking(rideId, bookingId);
      setBookings((prev) => prev.filter((b) => b._id !== bookingId));
      alert("❌ Booking cancelled!");
    } catch (err) {
      console.error("Cancel error:", err);
      alert("Failed to cancel booking.");
    }
  };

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

  if (loading) return <p className="loading-text">Loading bookings...</p>;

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
          {(isDriver ? driverActions : userActions).map((action, i) => (
            <button
              key={i}
              className="sidebar-btn"
              onClick={() => navigate(action.path)}
            >
              {action.label}
            </button>
          ))}
        </div>
      </aside>

      {/* ---------- Main Content ---------- */}
      <main className="dashboard-main">
        <div className="mybookings-section">
          <div className="mybookings-header">
            <h2>📘 My Bookings</h2>
            <p className="welcome-text">
              Manage your ride bookings easily, {user?.name} 👋
            </p>
          </div>

          <div className="bookings-container">
            {bookings.length === 0 ? (
              <p className="no-results">You have no active bookings.</p>
            ) : (
              bookings.map((b) => (
                <div key={b._id} className="booking-card">
                  <div className="booking-info">
                    <h3>
                      {b.startLocation} ➜ {b.destination}
                    </h3>
                    <p>
                      <strong>Date:</strong> {b.date}
                    </p>
                    <p>
                      <strong>Seats:</strong> {b.seats}
                    </p>
                    <p>
                      <strong>Driver:</strong> {b.driverName}
                    </p>
                  </div>

                  <button
                    className="cancel-btn"
                    onClick={() => handleCancel(b.rideId, b._id)}
                  >
                    Cancel Booking
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default MyBookings;
