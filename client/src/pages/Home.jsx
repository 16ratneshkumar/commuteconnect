import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => (
  <div className="home">
    {/* Hero Section */}
    <header className="hero">
      <div className="hero-content">
        <h1>Welcome to <span>CommuteConnect</span></h1>
        <p>
          Seamlessly share rides — whether you're a driver or a passenger,
          make your daily commute smarter and more affordable!
        </p>

        <div className="cta-buttons">
          <Link to="/login" className="btn">Login</Link>
          <Link to="/register" className="btn">Register</Link>
        </div>
      </div>
    </header>

    {/* Info Section */}
    <section className="info">
      <h2>Why Choose CommuteConnect?</h2>
      <div className="info-cards">
        <div className="card">
          <h3>🚗 Easy Ride Bookings</h3>
          <p>Find rides quickly using location and date filters for a smooth travel experience.</p>
        </div>
        <div className="card">
          <h3>🧭 Post Your Ride</h3>
          <p>Drivers can effortlessly post rides and manage their bookings through a clean dashboard.</p>
        </div>
        <div className="card">
          <h3>🔒 Secure Accounts</h3>
          <p>Every user is verified, ensuring a trustworthy and reliable commute every time.</p>
        </div>
      </div>
    </section>

    {/* Footer */}
    <footer className="home-footer">
      <p>© {new Date().getFullYear()} CommuteConnect | Made with 💙 for better commuting</p>
    </footer>
  </div>
);

export default Home;
