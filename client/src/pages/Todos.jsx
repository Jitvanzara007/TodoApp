import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Filter, Search, Edit, Trash2, CheckSquare } from 'lucide-react';
import useTodoStore from '../stores/todoStore';
import TodoModal from '../components/UI/TodoModal';

const Todos = () => {
  const { 
    todos, 
    isLoading, 
    fetchTodos, 
    toggleTodo, 
    deleteTodo 
  } = useTodoStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleAddTodo = () => {
    setEditingTodo(null);
    setIsModalOpen(true);
  };

  const handleEditTodo = (todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleToggleTodo = async (id) => {
    await toggleTodo(id);
  };

  const handleDeleteTodo = async (id) => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
      await deleteTodo(id);
    }
  };

  // Filter and search todos
  const filteredTodos = todos.filter(todo => {
    const matchesSearch = todo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         todo.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'completed' && todo.completed) ||
                         (filterStatus === 'pending' && !todo.completed);
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Todos</h1>
          <p className="text-slate-600 mt-2">Manage and organize your tasks</p>
        </div>
        <button 
          onClick={handleAddTodo}
          className="btn btn-primary"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Todo
        </button>
      </motion.div>

      {/* Filters and search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-6"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search todos..."
                className="input pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="btn btn-secondary"
          >
            <option value="all">All Todos</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </motion.div>

      {/* Todos list */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-slate-600 mt-2">Loading todos...</p>
          </div>
        ) : filteredTodos.length > 0 ? (
          filteredTodos.map((todo, index) => (
            <motion.div
              key={todo._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`card p-4 hover:shadow-md transition-all duration-200 border-l-4 ${
                todo.priority === 'high' ? 'border-red-500' :
                todo.priority === 'medium' ? 'border-yellow-500' : 'border-green-500'
              } group`}
            >
              <div className="flex items-start space-x-3">
                <button
                  onClick={() => handleToggleTodo(todo._id)}
                  className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    todo.completed ? 'bg-green-500 border-green-500' : 'border-slate-300 hover:border-green-500'
                  }`}
                >
                  {todo.completed && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
                
                <div className="flex-1 min-w-0">
                  <h3 className={`text-lg font-semibold ${todo.completed ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                    {todo.title}
                  </h3>
                  {todo.description && (
                    <p className={`text-sm mt-1 ${todo.completed ? 'line-through text-slate-400' : 'text-slate-600'}`}>
                      {todo.description}
                    </p>
                  )}
                  <div className="flex items-center space-x-4 mt-2">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      todo.priority === 'high' ? 'bg-red-100 text-red-800' :
                      todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {todo.priority}
                    </span>
                    {todo.dueDate && (
                      <span className="text-xs text-slate-500">
                        Due: {new Date(todo.dueDate).toLocaleDateString()}
                      </span>
                    )}
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      todo.completed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {todo.completed ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEditTodo(todo)}
                    className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                    title="Edit todo"
                  >
                    <Edit className="h-4 w-4 text-blue-600" />
                  </button>
                  <button
                    onClick={() => handleDeleteTodo(todo._id)}
                    className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                    title="Delete todo"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckSquare className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              {searchQuery || filterStatus !== 'all' ? 'No todos found' : 'No todos yet'}
            </h3>
            <p className="text-slate-600 mb-4">
              {searchQuery || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter criteria' 
                : 'Get started by creating your first todo'
              }
            </p>
            <button 
              onClick={handleAddTodo}
              className="btn btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Todo
            </button>
          </div>
        )}
      </motion.div>

      {/* Todo Modal */}
      <TodoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editTodo={editingTodo}
      />
    </div>
  );
};

export default Todos;
