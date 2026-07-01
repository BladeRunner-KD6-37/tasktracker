import axios from 'axios';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/tasks';

// Axios instance with default headers
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getTasks = async (queryParams = '') => {
  const response = await apiClient.get(`/${queryParams}`);
  return response.data;
};

export const getTaskById = async (id) => {
  const response = await apiClient.get(`/${id}`);
  return response.data;
};

export const createTask = async (taskData) => {
  const response = await apiClient.post('/', taskData);
  return response.data;
};

export const updateTask = async (id, taskData) => {
  const response = await apiClient.put(`/${id}`, taskData);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await apiClient.delete(`/${id}`);
  return response.data;
};
