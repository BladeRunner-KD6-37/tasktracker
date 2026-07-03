import axios from 'axios';

// Base API client
const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api',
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

// Team APIs
export const getTeams = () => apiClient.get('/teams').then(res => res.data);
export const createTeam = (data) => apiClient.post('/teams', data).then(res => res.data);
export const getTeam = (teamId) => apiClient.get(`/teams/${teamId}`).then(res => res.data);
export const getTeamMembers = (teamId) => apiClient.get(`/teams/${teamId}/members`).then(res => res.data);
export const inviteMember = (teamId, data) => apiClient.post(`/teams/${teamId}/invite`, data).then(res => res.data);
export const getPendingInvites = () => apiClient.get('/invites/pending').then(res => res.data);
export const respondToInvite = (teamId, accept) => apiClient.post(`/teams/${teamId}/respond`, { accept }).then(res => res.data);

// New Team To‑Do & Task APIs
export const getTeamTodos = (teamId) => apiClient.get(`/teams/${teamId}/todos`).then(res => res.data);
export const createTeamTodo = (teamId, data) => apiClient.post(`/teams/${teamId}/todos`, data).then(res => res.data);
export const getTeamTasks = (teamId, todoId) => apiClient.get(`/teams/${teamId}/todos/${todoId}/tasks`).then(res => res.data);
export const createTeamTask = (teamId, todoId, data) => apiClient.post(`/teams/${teamId}/todos/${todoId}/tasks`, data).then(res => res.data);
export const updateTeamTask = (teamId, taskId, data) => apiClient.patch(`/teams/${teamId}/tasks/${taskId}`, data).then(res => res.data);
export const getMyTasks = () => apiClient.get('/tasks/mine').then(res => res.data);

export default {
  signup,
  login,
  getCurrentUser,
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  getTeams,
  createTeam,
  getTeam,
  getTeamMembers,
  inviteMember,
  getPendingInvites,
  respondToInvite,
  getTeamTodos,
  createTeamTodo,
  getTeamTasks,
  createTeamTask,
  updateTeamTask,
  getMyTasks,
};
