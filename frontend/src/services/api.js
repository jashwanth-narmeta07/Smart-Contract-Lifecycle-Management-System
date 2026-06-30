import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  getMe:    ()     => api.get('/auth/me'),
  updatePassword: (data) => api.put('/auth/update-password', data),
};

export const contractAPI = {
  getAll:          (params) => api.get('/contracts', { params }),
  getById:         (id)     => api.get(`/contracts/${id}`),
  getStats:        ()       => api.get('/contracts/stats'),
  create:          (data)   => api.post('/contracts', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:          (id, data) => api.put(`/contracts/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete:          (id)     => api.delete(`/contracts/${id}`),
  // Employee: draft -> review
  submitForReview: (id)     => api.patch(`/contracts/${id}/submit-review`),
  // Manager/Admin: review -> active
  approve:         (id, data) => api.patch(`/contracts/${id}/approve`, data),
  // Manager/Admin: review -> draft (with required comment)
  requestChanges:  (id, data) => api.patch(`/contracts/${id}/request-changes`, data),
};

export const userAPI = {
  getAll:      (params) => api.get('/users', { params }),
  getById:     (id)     => api.get(`/users/${id}`),
  create:      (data)   => api.post('/users', data),
  update:      (id, data) => api.put(`/users/${id}`, data),
  delete:      (id)     => api.delete(`/users/${id}`),
  changeRole:  (id, role) => api.patch(`/users/${id}/role`, { role }),
  getProfile:  ()       => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
};

export default api;
