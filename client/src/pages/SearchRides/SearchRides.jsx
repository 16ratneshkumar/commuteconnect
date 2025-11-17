import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllRides, bookRide, authAPI } from '../../services/api';
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './SearchRides.css';

const SearchRides = () => {
  const [rides, setRides] = useState([]);
  const [filteredRides, setFilteredRides] = useState([]);
  const [filters, setFilters] = useState({
    startLocation: '',
    destination: '',
    date: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookingRideId, setBookingRideId] = useState(null);
  const [seatsToBook, setSeatsToBook] = useState({});
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const { isDriver, logout } = useAuth();
  const navigate = useNavigate();

  // Redirect to login if no token found
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const [ridesResponse, userResponse] = await Promise.all([
          getAllRides(),
          authAPI.getCurrentUser(),
        ]);

        const rideList = ridesResponse.data.rides || [];
        setRides(rideList);
        setFilteredRides(rideList);
        setUser(userResponse.data.user || userResponse.data);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load rides or user info');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSeatsChange = (rideId, value) => {
    setSeatsToBook((prev) => ({ ...prev, [rideId]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const { startLocation, destination, date } = filters;

    const filtered = rides.filter((ride) => {
      return (
        (startLocation === '' ||
          ride.startLocation.toLowerCase().includes(startLocation.toLowerCase())) &&
        (destination === '' ||
          ride.destination.toLowerCase().includes(destination.toLowerCase())) &&
        (date === '' || ride.date === date)
      );
    });

    setFilteredRides(filtered);
  };

  const handleBookRide = async (ride) => {
    const seats = parseInt(seatsToBook[ride._id] || 1);

    if (seats <= 0) return alert('❌ Please enter a valid number of seats.');
    if (seats > ride.availableSeats)
      return alert(`❌ Only ${ride.availableSeats} seat(s) available.`);
    if (!window.confirm(`Book ${seats} seat(s) for this ride?`)) return;

    try {
      setBookingRideId(ride._id);

      const payload = {
        seats,
        userId: user?._id,
        userName: user?.name,
      };

      await bookRide(ride._id, payload);
      alert('✅ Ride booked successfully!');

      setFilteredRides((prev) =>
        prev.map((r) =>
          r._id === ride._id
            ? { ...r, availableSeats: r.availableSeats - seats }
            : r
        )
      );
    } catch (error) {
      console.error('Error booking ride:', error);
      alert('❌ Failed to book ride. Please try again.');
    } finally {
      setBookingRideId(null);
    }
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

  if (loading) return <p className="loading-text">Loading rides...</p>;
  if (error) return <p className="error-text">{error}</p>;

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

      {/* ---------- Sidebar ---------- */}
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

      {/* ---------- Main Content ---------- */}
      <main className="dashboard-main">
        <div className="search-rides">
          <div className="search-header">
            <h2>🚗 Search Rides</h2>
            {user && <p className="welcome-text">Welcome, <strong>{user.name}</strong> 👋</p>}
          </div>

          {/* Filters */}
          <form className="filter-form" onSubmit={handleSearch}>
            <div className="form-group">
              <label>Start Location</label>
              <input
                type="text"
                name="startLocation"
                value={filters.startLocation}
                onChange={handleChange}
                placeholder="Enter start location"
              />
            </div>

            <div className="form-group">
              <label>Destination</label>
              <input
                type="text"
                name="destination"
                value={filters.destination}
                onChange={handleChange}
                placeholder="Enter destination"
              />
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={filters.date}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="search-btn">🔍 Search</button>
          </form>

          {/* Ride Results */}
          <div className="rides-container">
            {filteredRides.length === 0 ? (
              <p className="no-results">No rides found matching your filters.</p>
            ) : (
              filteredRides.map((ride) => (
                <div className="ride-card" key={ride._id}>
                  <div className="ride-info">
                    <h3>{ride.startLocation} ➜ {ride.destination}</h3>
                    <p><strong>Date:</strong> {ride.date}</p>
                    <p><strong>Time:</strong> {ride.time}</p>
                    <p><strong>Available Seats:</strong> {ride.availableSeats}</p>
                  </div>

                  <div className="ride-action">
                    <input
                      type="number"
                      min="1"
                      max={ride.availableSeats}
                      value={seatsToBook[ride._id] || 1}
                      onChange={(e) => handleSeatsChange(ride._id, e.target.value)}
                    />
                    <button
                      className="book-btn"
                      onClick={() => handleBookRide(ride)}
                      disabled={ride.availableSeats <= 0 || bookingRideId === ride._id}
                    >
                      {bookingRideId === ride._id ? 'Booking...' : 'Book Ride'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SearchRides;
