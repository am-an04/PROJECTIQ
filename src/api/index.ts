import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Automatically inject JWT token from localStorage if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// API Services
export const api = {
  auth: {
    register: (data: any) => apiClient.post('/auth/register', data),
    login: (data: any) => apiClient.post('/auth/login', data),
    getProfile: () => apiClient.get('/auth/me'),
    refresh: (refreshToken: string) => apiClient.post('/auth/refresh', { refreshToken })
  },
  projects: {
    create: (data: any) => apiClient.post('/projects', data),
    list: (params?: any) => apiClient.get('/projects', { params }),
    get: (id: string) => apiClient.get(`/projects/${id}`),
    update: (id: string, data: any) => apiClient.put(`/projects/${id}`, data),
    delete: (id: string) => apiClient.delete(`/projects/${id}`)
  },
  analyze: {
    process: (data: any) => apiClient.post('/analyze', data)
  },
  recommendations: {
    generate: (data: any) => apiClient.post('/recommendations', data),
    compare: (technologies: string[]) => apiClient.post('/recommendations/compare', { technologies })
  },
  planning: {
    generate: (data: any) => apiClient.post('/planning', data)
  },
  architecture: {
    generate: (data: any) => apiClient.post('/architecture', data)
  },
  evaluation: {
    evaluate: (data: any) => apiClient.post('/evaluation', data)
  },
  analytics: {
    getStats: () => apiClient.get('/analytics')
  },
  reports: {
    generate: (data: any, format: string = 'json', projectId?: string) => apiClient.post('/reports', { data, format, projectId })
  },
  dashboard: {
    getStats: () => apiClient.get('/dashboard/stats')
  },
  feedback: {
    submit: (data: any) => apiClient.post('/feedback', data)
  }
};
