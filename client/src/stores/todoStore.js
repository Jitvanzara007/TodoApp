import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { todoAPI } from '../services/api';
import toast from 'react-hot-toast';

const useTodoStore = create(
    persist(
        (set, get) => ({
            // State
            todos: [],
            isLoading: false,
            error: null,
            stats: {
                total: 0,
                completed: 0,
                pending: 0,
                thisWeek: 0
            },

            // Actions
            fetchTodos: async(params = {}) => {
                set({ isLoading: true, error: null });

                try {
                    const response = await todoAPI.getTodos(params);
                    const todos = response.data.todos || response.data;

                    set({
                        todos,
                        isLoading: false,
                        error: null
                    });

                    return { success: true, todos };
                } catch (error) {
                    const errorMessage = (error.response && error.response.data && error.response.data.message) || 'Failed to fetch todos';
                    set({
                        todos: [],
                        isLoading: false,
                        error: errorMessage
                    });

                    toast.error(errorMessage);
                    return { success: false, error: errorMessage };
                }
            },

            createTodo: async(todoData) => {
                set({ isLoading: true, error: null });

                try {
                    console.log('Creating todo with data:', todoData);
                    const response = await todoAPI.createTodo(todoData);
                    const newTodo = response.data.todo || response.data;

                    set(state => ({
                        todos: [newTodo, ...state.todos],
                        isLoading: false,
                        error: null
                    }));

                    toast.success('Todo created successfully!');
                    return { success: true, todo: newTodo };
                } catch (error) {
                    console.error('Create todo error:', error);
                    console.error('Error response:', error.response && error.response.data);
                    const errorMessage = (error.response && error.response.data && error.response.data.message) || 'Failed to create todo';
                    set({
                        isLoading: false,
                        error: errorMessage
                    });

                    toast.error(errorMessage);
                    return { success: false, error: errorMessage };
                }
            },

            updateTodo: async(id, todoData) => {
                set({ isLoading: true, error: null });

                try {
                    const response = await todoAPI.updateTodo(id, todoData);
                    const updatedTodo = response.data.todo || response.data;

                    set(state => ({
                        todos: state.todos.map(todo =>
                            todo._id === id ? updatedTodo : todo
                        ),
                        isLoading: false,
                        error: null
                    }));

                    toast.success('Todo updated successfully!');
                    return { success: true, todo: updatedTodo };
                } catch (error) {
                    const errorMessage = (error.response && error.response.data && error.response.data.message) || 'Failed to update todo';
                    set({
                        isLoading: false,
                        error: errorMessage
                    });

                    toast.error(errorMessage);
                    return { success: false, error: errorMessage };
                }
            },

            deleteTodo: async(id) => {
                set({ isLoading: true, error: null });

                try {
                    await todoAPI.deleteTodo(id);

                    set(state => ({
                        todos: state.todos.filter(todo => todo._id !== id),
                        isLoading: false,
                        error: null
                    }));

                    toast.success('Todo deleted successfully!');
                    return { success: true };
                } catch (error) {
                    const errorMessage = (error.response && error.response.data && error.response.data.message) || 'Failed to delete todo';
                    set({
                        isLoading: false,
                        error: errorMessage
                    });

                    toast.error(errorMessage);
                    return { success: false, error: errorMessage };
                }
            },

            toggleTodo: async(id) => {
                set({ isLoading: true, error: null });

                try {
                    const response = await todoAPI.toggleTodo(id);
                    const updatedTodo = response.data.todo || response.data;

                    set(state => ({
                        todos: state.todos.map(todo =>
                            todo._id === id ? updatedTodo : todo
                        ),
                        isLoading: false,
                        error: null
                    }));

                    return { success: true, todo: updatedTodo };
                } catch (error) {
                    const errorMessage = (error.response && error.response.data && error.response.data.message) || 'Failed to toggle todo';
                    set({
                        isLoading: false,
                        error: errorMessage
                    });

                    toast.error(errorMessage);
                    return { success: false, error: errorMessage };
                }
            },

            fetchStats: async() => {
                try {
                    const response = await todoAPI.getTodoStats();
                    const stats = response.data.stats || response.data;

                    set({ stats });
                    return { success: true, stats };
                } catch (error) {
                    const errorMessage = (error.response && error.response.data && error.response.data.message) || 'Failed to fetch stats';
                    set({ error: errorMessage });
                    return { success: false, error: errorMessage };
                }
            },

            clearError: () => {
                set({ error: null });
            },

            // Helper methods
            getTodosByStatus: (status) => {
                const { todos } = get();
                return todos.filter(todo => {
                    if (status === 'completed') return todo.completed;
                    if (status === 'pending') return !todo.completed;
                    return true;
                });
            },

            getTodosByPriority: (priority) => {
                const { todos } = get();
                return todos.filter(todo => todo.priority === priority);
            },

            searchTodos: (query) => {
                const { todos } = get();
                return todos.filter(todo =>
                    todo.title.toLowerCase().includes(query.toLowerCase()) ||
                    (todo.description && todo.description.toLowerCase().includes(query.toLowerCase()))
                );
            }
        }), {
            name: 'todo-storage',
            partialize: (state) => ({
                todos: state.todos,
                stats: state.stats,
            }),
        }
    )
);

export default useTodoStore;