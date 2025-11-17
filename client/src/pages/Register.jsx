import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './AuthForms.css';

const RegisterForm = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contactNo: '',
    password: '',
    confirmPassword: '',
    address: '',
    userType: 'User',
    vehicleInfo: {
      vehicleType: '',
      vehicleNumber: '',
      seatCapacity: ''
    }
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // ✅ Fixed handleChange to correctly handle nested vehicleInfo fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    // For driver vehicle fields
    if (['vehicleType', 'vehicleNumber', 'seatCapacity'].includes(name)) {
      setFormData((prev) => ({
        ...prev,
        vehicleInfo: {
          ...prev.vehicleInfo,
          [name]: value
        }
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value
      }));
    }

    // Clear specific field error
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // ✅ Validation logic for both user and driver
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.match(/^\S+@\S+\.\S+$/))
      newErrors.email = 'Please enter a valid email';
    if (!formData.contactNo.match(/^[0-9]{10}$/))
      newErrors.contactNo = 'Please enter a valid 10-digit contact number';
    if (formData.password.length < 8)
      newErrors.password = 'Password must be at least 8 characters';
    if (
      !formData.password.match(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])/
      )
    )
      newErrors.password =
        'Password must contain uppercase, lowercase, number, and special character';
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';
    if (!formData.address.trim()) newErrors.address = 'Address is required';

    // Driver-specific validation
    if (formData.userType === 'Driver') {
      if (!formData.vehicleInfo.vehicleType)
        newErrors.vehicleType = 'Vehicle type is required for drivers';
      if (!formData.vehicleInfo.vehicleNumber)
        newErrors.vehicleNumber = 'Vehicle number is required for drivers';
      if (
        !formData.vehicleInfo.seatCapacity ||
        Number(formData.vehicleInfo.seatCapacity) < 1
      )
        newErrors.seatCapacity = 'Valid seat capacity is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ✅ Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setMessage('');

    console.log('Submitting formData:', formData); // for debugging

    const result = await register(formData);
    setLoading(false);

    if (result.success) {
      setMessage('Registration successful! Redirecting...');
      setTimeout(() => navigate('/dashboard'), 1500);
    } else {
      setMessage(result.message || 'Registration failed. Try again.');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Register for CommuteConnect</h2>

        {message && (
          <div
            className={`message ${
              message.includes('successful') ? 'success' : 'error'
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {/* User Type Selection */}
          <div className="form-group">
            <label>I want to register as:</label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="userType"
                  value="User"
                  checked={formData.userType === 'User'}
                  onChange={handleChange}
                />
                User (Passenger)
              </label>
              <label>
                <input
                  type="radio"
                  name="userType"
                  value="Driver"
                  checked={formData.userType === 'Driver'}
                  onChange={handleChange}
                />
                Driver
              </label>
            </div>
          </div>

          {/* Name */}
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={errors.name ? 'error' : ''}
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          {/* Contact Number */}
          <div className="form-group">
            <label htmlFor="contactNo">Contact Number *</label>
            <input
              type="tel"
              id="contactNo"
              name="contactNo"
              value={formData.contactNo}
              onChange={handleChange}
              placeholder="10-digit number"
              className={errors.contactNo ? 'error' : ''}
            />
            {errors.contactNo && (
              <span className="error-text">{errors.contactNo}</span>
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'error' : ''}
            />
            {errors.password && (
              <span className="error-text">{errors.password}</span>
            )}
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password *</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={errors.confirmPassword ? 'error' : ''}
            />
            {errors.confirmPassword && (
              <span className="error-text">{errors.confirmPassword}</span>
            )}
          </div>

          {/* Address */}
          <div className="form-group">
            <label htmlFor="address">Address *</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows="3"
              className={errors.address ? 'error' : ''}
            />
            {errors.address && (
              <span className="error-text">{errors.address}</span>
            )}
          </div>

          {/* Driver-specific fields */}
          {formData.userType === 'Driver' && (
            <div className="driver-fields">
              <h3>Vehicle Information</h3>

              <div className="form-group">
                <label htmlFor="vehicleType">Vehicle Type *</label>
                <select
                  id="vehicleType"
                  name="vehicleType"
                  value={formData.vehicleInfo.vehicleType}
                  onChange={handleChange}
                  className={errors.vehicleType ? 'error' : ''}
                >
                  <option value="">Select vehicle type</option>
                  <option value="Car">Car</option>
                  <option value="Bike">Bike</option>
                  <option value="Auto">Auto</option>
                  <option value="Cab">Cab</option>
                </select>
                {errors.vehicleType && (
                  <span className="error-text">{errors.vehicleType}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="vehicleNumber">Vehicle Number *</label>
                <input
                  type="text"
                  id="vehicleNumber"
                  name="vehicleNumber"
                  value={formData.vehicleInfo.vehicleNumber}
                  onChange={handleChange}
                  placeholder="e.g., DL01AB1234"
                  className={errors.vehicleNumber ? 'error' : ''}
                />
                {errors.vehicleNumber && (
                  <span className="error-text">{errors.vehicleNumber}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="seatCapacity">Available Seats *</label>
                <input
                  type="number"
                  id="seatCapacity"
                  name="seatCapacity"
                  value={formData.vehicleInfo.seatCapacity}
                  onChange={handleChange}
                  min="1"
                  max="10"
                  className={errors.seatCapacity ? 'error' : ''}
                />
                {errors.seatCapacity && (
                  <span className="error-text">{errors.seatCapacity}</span>
                )}
              </div>
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>

          <p className="auth-link">
            Already have an account? <a href="/login">Login here</a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegisterForm;
