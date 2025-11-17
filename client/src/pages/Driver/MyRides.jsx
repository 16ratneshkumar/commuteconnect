import React, { useEffect, useState } from 'react';
import { getAllRides } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import './MyRides.css'; // ✅ Use the same CSS file

const MyRides = () => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const { user, logout, isDriver } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRides = async () => {
      try {
        const response = await getAllRides();
        setRides(response.data.rides || []);
      } catch (err) {
        console.error('Error fetching rides:', err);
        setError('Failed to load rides');
      } finally {
        setLoading(false);
      }
    };

    fetchRides();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const driverActions = [
    { label: 'My Rides', path: '/driver/rides' },
    { label: 'Post a Ride', path: '/driver/post-ride' },
    { label: 'View Bookings', path: '/driver/bookings' },
  ];

  const userActions = [
    { label: 'Search Rides', path: '/user/search-rides' },
    { label: 'My Bookings', path: '/user/bookings' },
    { label: 'Ride History', path: '/user/ride-history' },
  ];

  return (
    <div className="dashboard-container">
      {/* Topbar */}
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
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <h2>{isDriver ? 'Driver Menu' : 'User Menu'}</h2>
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

      {/* Main content */}
      <main className="dashboard-main">
        <div className="dashboard-card">
          <h2 className="section-title">My Rides</h2>

          {loading && <p className="loading-message">Loading rides...</p>}
          {error && <p className="error-message">{error}</p>}
          {!loading && !error && rides.length === 0 && (
            <p className="no-rides-message">No rides posted yet.</p>
          )}

          {!loading && rides.length > 0 && (
            <div className="rides-list">
              {rides.map((ride) => (
                <div className="ride-card" key={ride._id}>
                  <h3 className="ride-destination">
                    {ride.startLocation} ➜ {ride.destination}
                  </h3>
                  <div className="ride-details">
                    <p><strong>Date:</strong> {ride.date}</p>
                    <p><strong>Time:</strong> {ride.time}</p>
                    <p><strong>Available Seats:</strong> {ride.availableSeats}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default MyRides;
