import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Add the login token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token has expired, log the user out and send them to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const hadToken = localStorage.getItem('token');
    if (error.response?.status === 401 && hadToken) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Pulls a readable message out of any error
export function errorMessage(error) {
  return error.response?.data?.message || 'Something went wrong, please try again';
}

export default api;
