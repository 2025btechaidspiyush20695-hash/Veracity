import axios from 'axios';

// Customer Facing Storefront API Configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', 
});

// Securely grab the Customer Authentication Token for private endpoints (e.g., checkout/wishlist)
api.interceptors.request.use((config) => {
  const userInfo = localStorage.getItem('userInfo'); // Customers use 'userInfo', Admins use 'adminInfo'
  if (userInfo) {
    const { token } = JSON.parse(userInfo);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  return `${baseUrl}${url.startsWith('/') ? url : `/${url}`}`;
};

export default api;
