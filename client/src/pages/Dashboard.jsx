import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout, isDriver } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false); // 👈 for dropdown toggle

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
      {/* Top Header */}
      <header className="dashboard-topbar">
        <div className="menu-icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X size={28} /> : <Menu size={28} />}
        </div>

        <h1 className="app-title">CommuteConnect</h1>

        {/* User Dropdown */}
        <div className="user-dropdown">
          <span
            className="user-name clickable"
            onClick={() => setShowLogout(!showLogout)}
          >
            {user?.name}
          </span>

          {showLogout && (
            <div className="logout-dropdown">
              <p className="user-email">{user?.email}</p>
              <button className="logout-btn" onClick={handleLogout}>
                <LogOut size={18} /> Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <h2>{isDriver ? 'Driver Menu' : 'User Menu'}</h2>
        <div className="sidebar-actions">
          {(isDriver ? driverActions : userActions).map((action, index) => (
            <button
              key={index}
              className="sidebar-btn"
              onClick={() => {
                navigate(action.path);
                setSidebarOpen(false);
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <section className="dashboard-card">
          <h2 className="section-title">Your Profile</h2>

          <div className="profile-info">
            <div className="info-item"><strong>Name:</strong> {user?.name}</div>
            <div className="info-item"><strong>Email:</strong> {user?.email}</div>
            <div className="info-item"><strong>Contact:</strong> {user?.contactNo}</div>
            <div className="info-item"><strong>User Type:</strong> {user?.userType}</div>
          </div>

          {isDriver && user?.vehicleInfo && (
            <>
              <div className="divider"></div>
              <div className="vehicle-info">
                <h3 className="vehicle-title">Vehicle Information</h3>
                <div className="vehicle-grid">
                  <div><strong>Type:</strong> {user.vehicleInfo.vehicleType}</div>
                  <div><strong>Number:</strong> {user.vehicleInfo.vehicleNumber}</div>
                  <div><strong>Seats:</strong> {user.vehicleInfo.seatCapacity}</div>
                </div>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
