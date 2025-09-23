import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckSquare, Plus, Search, Filter, Trash2, Users } from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminTodos = () => {
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [expandedUsers, setExpandedUsers] = useState({});
  const [userTodos, setUserTodos] = useState({});
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddTodoModal, setShowAddTodoModal] = useState(false);
  const [newTodo, setNewTodo] = useState({ userId: '', title: '', description: '', priority: 'medium' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const urlSearch = searchParams.get('search');
  const isSearching = !!urlSearch;

  useEffect(() => {
    if (isSearching) {
      fetchSearchResults();
    } else {
      setSearchResults([]);
    }
  }, [urlSearch]);

  const fetchSearchResults = async () => {
    try {
      const response = await adminAPI.getAllTodos({ search: urlSearch });
      setSearchResults(response.data.todos || []);
    } catch (error) {
      console.error('Failed to fetch search results:', error);
      toast.error('Failed to search todos');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await adminAPI.getUsers(); // Get all users
      const regularUsers = (response.data.users || []).filter(user => user.role !== 'admin');
      setUsers(regularUsers);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserTodos = async (userId) => {
    try {
      const params = { userId };
      const urlSearch = searchParams.get('search');
      if (urlSearch) {
        params.search = urlSearch;
      }
      const response = await adminAPI.getAllTodos(params);
      setUserTodos(prev => ({
        ...prev,
        [userId]: response.data.todos || []
      }));
    } catch (error) {
      console.error('Failed to fetch user todos:', error);
      toast.error('Failed to load user todos');
    }
  };

  const toggleUserExpansion = (userId) => {
    setExpandedUsers(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));

    if (!expandedUsers[userId] && !userTodos[userId]) {
      fetchUserTodos(userId);
    }
  };

  const handleAddTodo = () => {
    setShowAddTodoModal(true);
  };

  const handleSubmitAddTodo = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createTodo(newTodo);
      toast.success('Todo created successfully');
      setShowAddTodoModal(false);
      setNewTodo({ userId: '', title: '', description: '', priority: 'medium' });
      // Refresh the user's todos if expanded
      if (expandedUsers[newTodo.userId]) {
        fetchUserTodos(newTodo.userId);
      }
    } catch (error) {
      console.error('Failed to create todo:', error);
      toast.error(error.response?.data?.message || 'Failed to create todo');
    }
  };

  const handleEditTodo = async (todoId, currentTitle, userId) => {
    const newTitle = window.prompt('Enter new title:', currentTitle);
    if (!newTitle || newTitle === currentTitle) return;

    const newDescription = window.prompt('Enter new description:');
    const newPriority = window.prompt('Enter new priority (high/medium/low):');

    const updateData = { title: newTitle };
    if (newDescription !== null) updateData.description = newDescription;
    if (newPriority) updateData.priority = newPriority;

    try {
      await adminAPI.updateTodo(todoId, updateData);
      toast.success('Todo updated successfully');
      fetchUserTodos(userId); // Refresh
    } catch (error) {
      console.error('Failed to update todo:', error);
      toast.error('Failed to update todo');
    }
  };

  const handleDeleteTodo = async (todoId, todoTitle, userId) => {
    if (!window.confirm(`Are you sure you want to delete the todo "${todoTitle}"?`)) {
      return;
    }

    try {
      await adminAPI.deleteTodo(todoId);
      toast.success('Todo deleted successfully');
      // Refresh the user's todos
      fetchUserTodos(userId);
    } catch (error) {
      console.error('Failed to delete todo:', error);
      toast.error('Failed to delete todo');
    }
  };
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-900">All Todos</h1>
          <p className="text-slate-600 mt-2">Manage todos across all users</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddTodo}>
          <Plus className="h-5 w-5 mr-2" />
          Add Todo
        </button>
      </motion.div>

      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-6"
      >
        <p className="text-slate-600">
          {isSearching
            ? `Search results for "${urlSearch}". Found ${searchResults.length} todos.`
            : "Click on a user to view their todos. You can edit or delete any todo."
          }
        </p>
      </motion.div>

      {/* Content */}
      {isSearching ? (
        /* Search Results */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-4">Search Results</h3>
            {searchResults.length > 0 ? (
              <div className="space-y-3">
                {searchResults.map((todo) => (
                  <div key={todo._id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-slate-50 rounded-lg gap-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                        todo.completed ? 'bg-success-500 border-success-500' : 'border-slate-300'
                      }`}>
                        {todo.completed && (
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <span className={`flex-1 ${todo.completed ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                        {todo.title}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:space-x-3">
                      <span className="text-sm text-slate-600">by {todo.user?.name || 'Unknown'}</span>
                      <span className={`badge text-xs ${
                        todo.priority === 'high' ? 'badge-error' :
                        todo.priority === 'medium' ? 'badge-warning' : 'badge-success'
                      }`}>
                        {todo.priority}
                      </span>
                      <span className={`badge text-xs ${
                        todo.completed ? 'badge-success' : 'badge-warning'
                      }`}>
                        {todo.completed ? 'Completed' : 'Pending'}
                      </span>
                      <button
                        className="text-error-600 hover:text-error-900 text-sm px-2 py-1 rounded hover:bg-error-50 transition-colors"
                        onClick={() => handleDeleteTodo(todo._id, todo.title, todo.user?._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-center py-8">No todos found matching your search.</p>
            )}
          </div>
        </motion.div>
      ) : (
        /* Users with todos */
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-slate-600 mt-2">Loading users...</p>
            </div>
          ) : users.length > 0 ? users.map((user, index) => (
          <motion.div
            key={user._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            className="card"
          >
            <div
              className="p-4 sm:p-6 cursor-pointer hover:bg-slate-50 transition-colors"
              onClick={() => toggleUserExpansion(user._id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base sm:text-lg font-medium text-slate-900 truncate">{user.name}</h3>
                    <p className="text-sm text-slate-600 truncate">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm text-slate-600">Todos</p>
                    <p className="text-lg font-semibold text-slate-900">
                      {userTodos[user._id]?.length || 0}
                    </p>
                  </div>
                  <div className={`transform transition-transform ${expandedUsers[user._id] ? 'rotate-180' : ''}`}>
                    <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {expandedUsers[user._id] && (
              <div className="border-t border-slate-200">
                {userTodos[user._id] ? (
                  userTodos[user._id].length > 0 ? (
                    <div className="p-4 sm:p-6 space-y-3">
                      {userTodos[user._id].map((todo) => (
                        <div key={todo._id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-slate-50 rounded-lg gap-3">
                          <div className="flex items-center space-x-3">
                            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                              todo.completed ? 'bg-success-500 border-success-500' : 'border-slate-300'
                            }`}>
                              {todo.completed && (
                                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              )}
                            </div>
                            <span className={`flex-1 ${todo.completed ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                              {todo.title}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 sm:space-x-3">
                            <span className={`badge text-xs ${
                              todo.priority === 'high' ? 'badge-error' :
                              todo.priority === 'medium' ? 'badge-warning' : 'badge-success'
                            }`}>
                              {todo.priority}
                            </span>
                            <span className={`badge text-xs ${
                              todo.completed ? 'badge-success' : 'badge-warning'
                            }`}>
                              {todo.completed ? 'Completed' : 'Pending'}
                            </span>
                            <div className="flex gap-2">
                              <button
                                className="text-primary-600 hover:text-primary-900 text-sm px-2 py-1 rounded hover:bg-primary-50 transition-colors"
                                onClick={() => handleEditTodo(todo._id, todo.title, user._id)}
                              >
                                Edit
                              </button>
                              <button
                                className="text-error-600 hover:text-error-900 text-sm px-2 py-1 rounded hover:bg-error-50 transition-colors"
                                onClick={() => handleDeleteTodo(todo._id, todo.title, user._id)}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 sm:p-6 text-center text-slate-500">
                      No todos for this user
                    </div>
                  )
                ) : (
                  <div className="p-4 sm:p-6 text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-slate-600 mt-2">Loading todos...</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
          )) : (
            <div className="text-center py-8">
              <p className="text-slate-500">No users found</p>
            </div>
          )}
        </div>
      )}

      {/* Add Todo Modal */}
      {showAddTodoModal && createPortal(
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-md flex items-center justify-center z-[999] p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl z-[1000] relative border border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckSquare className="h-5 w-5 text-green-600" />
                </div>
                <h3 className="n-xl font-semibold text-slate-900">Add New Todo</h3>
              </div>
              <button
                onClick={() => setShowAddTodoModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleSubmitAddTodo} className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Assign to User
                  </label>
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-green-500 focus:ring-4 focus:ring-green-500/20 transition-all bg-slate-50 focus:bg-white appearance-none"
                      value={newTodo.userId}
                      onChange={(e) => setNewTodo({ ...newTodo, userId: e.target.value })}
                      required
                    >
                      <option value="">Select a user</option>
                      {users.map(user => (
                        <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Todo Title
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-green-500 focus:ring-4 focus:ring-green-500/20 transition-all bg-slate-50 focus:bg-white"
                      placeholder="Enter todo title"
                      value={newTodo.title}
                      onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Description (Optional)
                  </label>
                  <div className="relative">
                    <textarea
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-green-500 focus:ring-4 focus:ring-green-500/20 transition-all bg-slate-50 focus:bg-white resize-none"
                      placeholder="Enter todo description"
                      rows="3"
                      value={newTodo.description}
                      onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Priority Level
                  </label>
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-green-500 focus:ring-4 focus:ring-green-500/20 transition-all bg-slate-50 focus:bg-white appearance-none"
                      value={newTodo.priority}
                      onChange={(e) => setNewTodo({ ...newTodo, priority: e.target.value })}
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end space-x-4 pt-6 border-t border-slate-200">
                <button
                  type="button"
                  className="px-6 py-3 text-slate-600 hover:text-slate-800 font-medium transition-colors"
                  onClick={() => setShowAddTodoModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white font-medium rounded-xl hover:shadow-lg transform hover:scale-105 transition-all"
                >
                  Create Todo
                </button>
              </div>
            </form>
          </div>
        </div>
      , document.body)}
    </div>
  );
};

export default AdminTodos;
