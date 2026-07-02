import axios from 'axios';

// Base API client
const apiClient = axios.create({
  baseURL: '/api',
});

// Attach JWT token to every request if present
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global response handling for auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Remove invalid token and redirect to login
      localStorage.removeItem('jwt');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const signup = (data) => apiClient.post('/auth/signup', data).then((res) => res.data);
export const login = (data) => apiClient.post('/auth/login', data).then((res) => res.data);
export const getCurrentUser = () => apiClient.get('/auth/me').then((res) => res.data);

// Todo API (personal todos)
export const getTodos = () => apiClient.get('/todos').then((res) => res.data);
export const createTodo = (data) => apiClient.post('/todos', data).then((res) => res.data);
export const updateTodo = (id, data) => apiClient.patch(`/todos/${id}`, data).then((res) => res.data);
export const deleteTodo = (id) => apiClient.delete(`/todos/${id}`).then((res) => res.data);

export default {
  signup,
  login,
  getCurrentUser,
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
};
