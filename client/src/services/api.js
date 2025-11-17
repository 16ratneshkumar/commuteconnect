import axios from 'axios';

// ==================
// AXIOS INSTANCE
// ==================
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==================
// INTERCEPTORS
// ==================
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================
// AUTH API METHODS
// ==================
export const authAPI = {
  register: (userData) => API.post('/auth/register', userData),
  login: (credentials) => API.post('/auth/login', credentials),
  getCurrentUser: () => API.get('/auth/me'),
};

// ==================
// RIDES API METHODS
// ==================
export const postRide = (rideData) => API.post('/rides', rideData);
export const getAllRides = () => API.get('/rides');
export const bookRide = (rideId, data) => API.post(`/rides/${rideId}/book`, data);

// ✅ Get all rides with bookings (for driver)
export const getDriverBookings = (driverId) => API.get(`/rides/bookings/${driverId}`);

// ✅ Get all bookings for a user
export const getUserBookings = (userId) => API.get(`/rides/user/${userId}/bookings`);

// ✅ Cancel booking (works for both user and driver)
export const cancelBooking = (rideId, bookingId) =>
  API.delete(`/rides/${rideId}/bookings/${bookingId}`);

// ==================
export default API;
