import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api/v1' : 'http://localhost:5000/api/v1');

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject JWT token from localStorage if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

function clearSession() {
  for (const key of ['token', 'user', 'openai_api_key', 'gemini_api_key']) localStorage.removeItem(key);
  for (const key of ['activeProjectId', 'openai_api_key', 'gemini_api_key']) sessionStorage.removeItem(key);
}
export async function signOut() {
  try {
    await apiClient.post('/auth/logout', undefined, { timeout: 2000 });
  } catch {
    /* End the local session even if the API is offline. */
  } finally {
    clearSession();
    window.location.replace('/login');
  }
}
apiClient.interceptors.response.use(
  (r) => r,
  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.headers?.Authorization === 'Bearer ' + localStorage.getItem('token') &&
      location.pathname.startsWith('/dashboard')
    ) {
      clearSession();
      window.location.replace('/login');
    }
    return Promise.reject(error);
  },
);
// API Services
export const api = {
  auth: {
    register: (data: any) => apiClient.post('/auth/register', data),
    login: (data: any) => apiClient.post('/auth/login', data),
    getProfile: () => apiClient.get('/auth/me'),
    refresh: (refreshToken: string) => apiClient.post('/auth/refresh', { refreshToken }),
  },
  projects: {
    saveCareer: (id: string, profile: unknown) => apiClient.post('/projects/' + id + '/career', profile),
    review: (input: unknown) => apiClient.post('/projects/review', input),
    analyzeExisting: (id: string, input: unknown) => apiClient.post('/projects/' + id + '/analyze', input),
    analyze: (input: unknown) => apiClient.post('/projects/analyze', input),
    create: (data: any) => apiClient.post('/projects', data),
    list: (params?: any) => apiClient.get('/projects', { params }),
    get: (id: string) => apiClient.get(`/projects/${id}`),
    update: (id: string, data: any) => apiClient.put(`/projects/${id}`, data),
    delete: (id: string) => apiClient.delete(`/projects/${id}`),
  },
  analyze: {
    process: (data: any) => apiClient.post('/analyze', data),
  },
  recommendations: {
    generate: (data: any) => apiClient.post('/recommendations', data),
    compare: (technologies: string[]) => apiClient.post('/recommendations/compare', { technologies }),
  },
  planning: {
    generate: (data: any) => apiClient.post('/planning', data),
  },
  architecture: {
    generate: (data: any) => apiClient.post('/architecture', data),
  },
  evaluation: {
    evaluate: (data: any) => apiClient.post('/evaluation', data),
  },
  analytics: {
    getStats: () => apiClient.get('/analytics'),
  },
  reports: {
    generate: (data: any, format: string = 'json', projectId?: string) =>
      apiClient.post('/reports', { data, format, projectId }),
  },
  dashboard: {
    getStats: () => apiClient.get('/dashboard/stats'),
  },
  feedback: {
    submit: (data: any) => apiClient.post('/feedback', data),
  },
};
