import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const useAuthStore = create(
    persist(
        (set, get) => ({
            // State
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            // Actions
            login: async(credentials) => {
                set({ isLoading: true, error: null });

                try {
                    const response = await authAPI.login(credentials);
                    const { user, accessToken } = response.data;

                    // Store token in localStorage
                    localStorage.setItem('accessToken', accessToken);

                    set({
                        user,
                        accessToken,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                    });

                    toast.success(`Welcome back, ${user.name}!`);
                    return { success: true, user };
                } catch (error) {
                    const errorMessage = (error.response && error.response.data && error.response.data.message) || 'Login failed';
                    set({
                        user: null,
                        accessToken: null,
                        isAuthenticated: false,
                        isLoading: false,
                        error: errorMessage,
                    });

                    toast.error(errorMessage);
                    return { success: false, error: errorMessage };
                }
            },

            signup: async(userData) => {
                set({ isLoading: true, error: null });

                try {
                    const response = await authAPI.signup(userData);
                    const { user, accessToken } = response.data;

                    // Store token in localStorage
                    localStorage.setItem('accessToken', accessToken);

                    set({
                        user,
                        accessToken,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                    });

                    toast.success(`Welcome to TodoApp, ${user.name}!`);
                    return { success: true, user };
                } catch (error) {
                    const errorMessage = (error.response && error.response.data && error.response.data.message) || 'Signup failed';
                    set({
                        user: null,
                        accessToken: null,
                        isAuthenticated: false,
                        isLoading: false,
                        error: errorMessage,
                    });

                    toast.error(errorMessage);
                    return { success: false, error: errorMessage };
                }
            },

            logout: async() => {
                set({ isLoading: true });

                try {
                    await authAPI.logout();
                } catch (error) {
                    console.error('Logout error:', error);
                } finally {
                    // Clear all state regardless of API call success
                    localStorage.removeItem('accessToken');

                    set({
                        user: null,
                        accessToken: null,
                        isAuthenticated: false,
                        isLoading: false,
                        error: null,
                    });

                    toast.success('Logged out successfully');
                }
            },

            getCurrentUser: async() => {
                set({ isLoading: true });

                try {
                    const response = await authAPI.getCurrentUser();
                    const { user } = response.data;

                    set({
                        user,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                    });

                    return { success: true, user };
                } catch (error) {
                    const errorMessage = (error.response && error.response.data && error.response.data.message) || 'Failed to get user';
                    set({
                        user: null,
                        isAuthenticated: false,
                        isLoading: false,
                        error: errorMessage,
                    });

                    // Clear invalid token
                    localStorage.removeItem('accessToken');

                    return { success: false, error: errorMessage };
                }
            },

            updateToken: (newToken) => {
                localStorage.setItem('accessToken', newToken);
                set({ accessToken: newToken });
            },

            clearError: () => {
                set({ error: null });
            },

            // Helper methods
            isAdmin: () => {
                const { user } = get();
                return user && user.role === 'admin';
            },

            isUser: () => {
                const { user } = get();
                return user && user.role === 'user';
            },

            hasRole: (role) => {
                const { user } = get();
                return user && user.role === role;
            },

            // Initialize auth state from localStorage
            initializeAuth: async() => {
                const token = localStorage.getItem('accessToken');
                if (token) {
                    set({ accessToken: token, isAuthenticated: true });
                    // Try to get current user to validate token
                    const result = await get().getCurrentUser();
                    if (!result.success) {
                        // Token is invalid, clear everything
                        localStorage.removeItem('accessToken');
                        set({
                            user: null,
                            accessToken: null,
                            isAuthenticated: false,
                        });
                    }
                }
            },

            // Set user data directly (used for Keycloak sync)
            setUserData: (userData) => {
                set({
                    user: userData,
                    isAuthenticated: true,
                    isLoading: false,
                    error: null,
                });
            },
        }), {
            name: 'auth-storage',
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);

export default useAuthStore;