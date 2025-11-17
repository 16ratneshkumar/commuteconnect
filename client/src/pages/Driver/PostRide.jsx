import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { postRide } from '../../services/api';
import { Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import './PostRide.css'; // ✅ Separate CSS file for styling

const PostRide = () => {
  const { user, logout, isDriver } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rideData, setRideData] = useState({
    startLocation: '',
    destination: '',
    date: '',
    time: '',
    availableSeats: '',
  });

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setRideData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await postRide(rideData);
      alert('✅ Ride posted successfully!');
      console.log('Ride created:', response.data);
      setRideData({
        startLocation: '',
        destination: '',
        date: '',
        time: '',
        availableSeats: '',
      });
    } catch (error) {
      console.error('Error posting ride:', error);
      alert('❌ Failed to post ride');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      {/* === Topbar === */}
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

      {/* === Sidebar === */}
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

      {/* === Main Content === */}
      <main className="dashboard-main">
        <div className="dashboard-card form-centered">
          <h2 className="section-title">Post a Ride</h2>
          <form onSubmit={handleSubmit} className="ride-form">
            <div className="form-group">
              <label>Start Location</label>
              <input
                type="text"
                name="startLocation"
                value={rideData.startLocation}
                onChange={handleChange}
                required
                placeholder="Enter starting point"
              />
            </div>

            <div className="form-group">
              <label>Destination</label>
              <input
                type="text"
                name="destination"
                value={rideData.destination}
                onChange={handleChange}
                required
                placeholder="Enter destination"
              />
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={rideData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Time</label>
              <input
                type="time"
                name="time"
                value={rideData.time}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Available Seats</label>
              <input
                type="number"
                name="availableSeats"
                value={rideData.availableSeats}
                onChange={handleChange}
                min="1"
                required
              />
            </div>

            <button type="submit" className="ride-submit-btn" disabled={loading}>
              {loading ? 'Posting...' : 'Post Ride'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default PostRide;
