import React, { useEffect, useState } from 'react';
import { getDriverBookings, cancelBooking } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import './ViewBookings.css';
import { useNavigate } from 'react-router-dom';

const ViewBookings = () => {
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await getDriverBookings(user?._id);
        setBookings(res.data.rides || []);
      } catch (err) {
        console.error('Error fetching bookings:', err);
      } finally {
        setLoading(false);
      }
    };
    if (user?._id) fetchBookings();
  }, [user]);

  const handleCancel = async (rideId, bookingId) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await cancelBooking(rideId, bookingId);
      setBookings(prev =>
        prev.map(r =>
          r._id === rideId
            ? { ...r, bookings: r.bookings.filter(b => b._id !== bookingId) }
            : r
        )
      );
      alert('Booking cancelled');
    } catch (err) {
      console.error('Cancel error:', err);
      alert('Failed to cancel booking');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      {/* Topbar */}
      <div className="dashboard-topbar">
        <div className="menu-icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </div>
        <h1 className="app-title">CommuteConnect</h1>

        <div className="user-dropdown">
          <span className="user-name clickable" onClick={() => setShowDropdown(!showDropdown)}>
            {user?.name || 'User'}
          </span>

          {showDropdown && (
            <div className="logout-dropdown">
              <p className="user-email">{user?.email}</p>
              <button
                className="logout-btn"
                onClick={() => navigate('/dashboard')}
                style={{ background: '#2563eb', marginBottom: '8px' }}
              >
                <LayoutDashboard size={16} />
                Dashboard
              </button>
              <button className="logout-btn" onClick={handleLogout}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <h2>Driver Menu</h2>
        <div className="sidebar-actions">
          <button className="sidebar-btn" onClick={() => navigate('/driver/rides')}>
            My Rides
          </button>
          <button className="sidebar-btn" onClick={() => navigate('/driver/post-ride')}>
            Post a Ride
          </button>
          <button className="sidebar-btn" onClick={() => navigate('/driver/bookings')}>
            View Bookings
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="dashboard-main">
        <div className="dashboard-card">
          <h2 className="section-title">Bookings Overview</h2>

          {loading ? (
            <p className="loading-message">Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <p className="no-rides-message">No bookings yet.</p>
          ) : (
            bookings.map((ride) => (
              <div key={ride._id} className="ride-card">
                <h3 className="ride-destination">
                  {ride.startLocation} ➜ {ride.destination}
                </h3>
                <p><strong>Date:</strong> {ride.date} | <strong>Time:</strong> {ride.time}</p>
                <p><strong>Available Seats:</strong> {ride.availableSeats}</p>

                <div className="ride-details">
                  <h4>Bookings:</h4>
                  {ride.bookings.length === 0 ? (
                    <p>No bookings yet.</p>
                  ) : (
                    <ul>
                      {ride.bookings.map((b) => (
                        <li key={b._id} className="booking-item">
                          <span>
                            {b.user?.name || 'Guest'} ({b.seats} seats)
                          </span>
                          <button
                            className="cancel-btn"
                            onClick={() => handleCancel(ride._id, b._id)}
                          >
                            Cancel
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default ViewBookings;
