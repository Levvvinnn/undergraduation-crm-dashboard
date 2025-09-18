// frontend/src/services/api.js
import axios from 'axios';
import { auth } from '../firebase';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to all requests
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// API methods
export const apiService = {
  // Students
  getStudents: () => api.get('/students'),
  getStudent: (id) => api.get(`/students/${id}`),
  createStudent: (data) => api.post('/students', data),
  updateStudent: (id, data) => api.put(`/students/${id}`, data),
  
  // Communications
  addCommunication: (studentId, data) => api.post(`/students/${studentId}/communications`, data),
  
  // Notes
  addNote: (studentId, data) => api.post(`/students/${studentId}/notes`, data),
  deleteNote: (studentId, noteId) => api.delete(`/students/${studentId}/notes/${noteId}`),
  
  // Initialize sample data
  initSampleData: () => api.post('/init-sample-data'),
  
  // Health check
  healthCheck: () => api.get('/health')
};

export default apiService;