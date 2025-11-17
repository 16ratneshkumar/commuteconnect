import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import SearchRides from './pages/SearchRides/SearchRides';
import MyBookings from './pages/MyBookings/MyBookings';
import RideHistory from './pages/RideHistory/RideHistory';
import MyRides from './pages/Driver/MyRides';
import PostRide from './pages/Driver/PostRide';
import ViewBookings from './pages/Driver/ViewBookings';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<RegisterForm />} />

            {/* Protected routes - All authenticated users */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>

            {/* Protected routes - Only Drivers */}
            <Route element={<ProtectedRoute allowedRoles={['Driver']} />}>
              <Route path="/driver/rides" element={<MyRides />} />
              <Route path="/driver/post-ride" element={<PostRide />} />
              <Route path="/driver/bookings" element={<ViewBookings />} />
            </Route>

            {/* Protected routes - Only Users */}
            <Route element={<ProtectedRoute allowedRoles={['User']} />}>
              <Route path="/user/search-rides" element={<SearchRides />} />
              <Route path="/user/bookings" element={<MyBookings />} />
              <Route path="/user/ride-history" element={<RideHistory />} />
            </Route>

            {/* Catch all - redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
