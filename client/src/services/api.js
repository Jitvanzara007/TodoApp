import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance
const api = axios.create({
    baseURL: '/api',
    timeout: 10000,
    withCredentials: true, // Important for cookies
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async(error) => {
        const originalRequest = error.config;

        // If error is 401 and we haven't already tried to refresh
        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // Try to refresh the token
                const response = await axios.post('/api/auth/refresh', {}, {
                    withCredentials: true,
                });

                const { accessToken } = response.data;
                localStorage.setItem('accessToken', accessToken);

                // Retry the original request with new token
                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                // Refresh failed, redirect to login
                localStorage.removeItem('accessToken');
                localStorage.removeItem('user');

                // Only show toast if we're not already on login page
                if (!window.location.pathname.includes('/login')) {
                    toast.error('Session expired. Please login again.');
                }

                // Redirect to login
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        // Handle other errors
        if (error.response && error.response.status >= 500) {
            toast.error('Server error. Please try again later.');
        } else if (error.response && error.response.data && error.response.data.message) {
            toast.error(error.response.data.message);
        } else if (error.message === 'Network Error') {
            toast.error('Network error. Please check your connection.');
        }

        return Promise.reject(error);
    }
);

// API methods
export const authAPI = {
    signup: (userData) => api.post('/auth/signup', userData),
    login: (credentials) => api.post('/auth/login', credentials),
    logout: () => api.post('/auth/logout'),
    getCurrentUser: () => api.get('/auth/me'),
};

export const todoAPI = {
    getTodos: (params) => api.get('/todos', { params }),
    getTodo: (id) => api.get(`/todos/${id}`),
    createTodo: (todoData) => api.post('/todos', todoData),
    updateTodo: (id, todoData) => api.put(`/todos/${id}`, todoData),
    deleteTodo: (id) => api.delete(`/todos/${id}`),
    toggleTodo: (id) => api.patch(`/todos/${id}/toggle`),
    archiveTodo: (id) => api.patch(`/todos/${id}/archive`),
    getTodoStats: () => api.get('/todos/stats'),
};

export const adminAPI = {
    getUsers: (params) => api.get('/admin/users', { params }),
    createUser: (userData) => api.post('/admin/users', userData),
    getUser: (id) => api.get(`/admin/users/${id}`),
    updateUser: (id, userData) => api.put(`/admin/users/${id}`, userData),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
    getAllTodos: (params) => api.get('/admin/todos', { params }),
    createTodo: (todoData) => api.post('/admin/todos', todoData),
    updateTodo: (id, todoData) => api.put(`/admin/todos/${id}`, todoData),
    deleteTodo: (id) => api.delete(`/admin/todos/${id}`),
    getDashboardStats: () => api.get('/admin/stats'),
};

export default api;