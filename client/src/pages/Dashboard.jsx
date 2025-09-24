import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckSquare, Plus, TrendingUp, Calendar, Edit, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import useAuthStore from '../stores/authStore';
import useTodoStore from '../stores/todoStore';
import TodoModal from '../components/UI/TodoModal';
import { useKeycloak } from '../App';

const Dashboard = () => {
   const { user, isAdmin } = useAuthStore();
   const { keycloak: keycloakInstance, initialized, authenticated } = useKeycloak();
   const navigate = useNavigate();

   // Determine admin status for both auth methods
   const isUsingKeycloak = initialized && authenticated;
   const keycloakRoles = keycloakInstance?.tokenParsed?.realm_access?.roles || [];
   const keycloakClientRoles = keycloakInstance?.tokenParsed?.resource_access?.['todo-app']?.roles || [];
   const allKeycloakRoles = [...keycloakRoles, ...keycloakClientRoles];

   // Debug logging
   console.log('Keycloak auth status:', { isUsingKeycloak, authenticated, initialized });
   console.log('Keycloak roles:', { keycloakRoles, keycloakClientRoles, allKeycloakRoles });
   console.log('User from store:', user);

   const isKeycloakAdmin = allKeycloakRoles.includes('realm-admin') ||
                          allKeycloakRoles.includes('admin') ||
                          allKeycloakRoles.includes('ADMIN') ||
                          allKeycloakRoles.includes('manage-users') ||
                          allKeycloakRoles.includes('view-users');
   const isUserAdmin = isUsingKeycloak ? isKeycloakAdmin : isAdmin();

   console.log('Admin detection:', { isKeycloakAdmin, isUserAdmin, isAdmin: isAdmin() });
   const {
     todos,
     stats,
     isLoading,
     fetchTodos,
     fetchStats,
     toggleTodo,
     deleteTodo
   } = useTodoStore();

   const [isModalOpen, setIsModalOpen] = useState(false);
   const [editingTodo, setEditingTodo] = useState(null);

   // Redirect admin to admin dashboard
   useEffect(() => {
     console.log('Checking admin redirect:', { isUserAdmin, isUsingKeycloak, isKeycloakAdmin });
     if (isUserAdmin) {
       console.log('Redirecting to admin dashboard');
       navigate('/admin', { replace: true });
     }
   }, [isUserAdmin, navigate, isUsingKeycloak, isKeycloakAdmin]);

   // Fetch todos and stats on component mount - only when user is authenticated
   useEffect(() => {
     if (!isUserAdmin && user) {
       fetchTodos();
       fetchStats();
     }
   }, [fetchTodos, fetchStats, isUserAdmin, user]);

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

  // Get recent todos (last 4)
  const recentTodos = todos.slice(0, 4);

  // Chart data
  const pieData = [
    { name: 'Completed', value: stats.completed || todos.filter(t => t.completed).length, color: '#10B981' },
    { name: 'Pending', value: stats.pending || todos.filter(t => !t.completed).length, color: '#F59E0B' }
  ];

  const priorityData = [
    { name: 'High', value: todos.filter(t => t.priority === 'high').length, color: '#EF4444' },
    { name: 'Medium', value: todos.filter(t => t.priority === 'medium').length, color: '#F59E0B' },
    { name: 'Low', value: todos.filter(t => t.priority === 'low').length, color: '#10B981' }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl p-8 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {user?.name}! 👋
            </h1>
            <p className="text-primary-100 text-lg">
              Ready to tackle your tasks today?
            </p>
          </div>
          <div className="hidden sm:block">
            <div className="h-20 w-20 bg-white/20 rounded-full flex items-center justify-center">
              <CheckSquare className="h-10 w-10 text-white" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Todos', value: stats.total || todos.length, icon: CheckSquare, color: 'primary' },
          { title: 'Completed', value: stats.completed || todos.filter(t => t.completed).length, icon: TrendingUp, color: 'success' },
          { title: 'Pending', value: stats.pending || todos.filter(t => !t.completed).length, icon: Calendar, color: 'warning' },
          { title: 'This Week', value: stats.thisWeek || 0, icon: Plus, color: 'secondary' },
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            className="card p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                <stat.icon className={`h-6 w-6 text-${stat.color}-600`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Task Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Priority Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8">
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Recent todos */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-900">Recent Todos</h2>
          <button 
            onClick={handleAddTodo}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Todo
          </button>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-slate-600 mt-2">Loading todos...</p>
            </div>
          ) : recentTodos.length > 0 ? (
            recentTodos.map((todo, index) => (
              <motion.div
                key={todo._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className={`flex items-center space-x-3 p-3 rounded-lg border-l-4 ${
                  todo.priority === 'high' ? 'border-red-500' :
                  todo.priority === 'medium' ? 'border-yellow-500' : 'border-green-500'
                } bg-slate-50 hover:bg-slate-100 transition-colors group`}
              >
                <button
                  onClick={() => handleToggleTodo(todo._id)}
                  className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                    todo.completed ? 'bg-green-500 border-green-500' : 'border-slate-300 hover:border-green-500'
                  }`}
                >
                  {todo.completed && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
                <span className={`flex-1 ${todo.completed ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                  {todo.title}
                </span>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  todo.priority === 'high' ? 'bg-red-100 text-red-800' :
                  todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                }`}>
                  {todo.priority}
                </span>
                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEditTodo(todo)}
                    className="p-1 hover:bg-blue-100 rounded transition-colors"
                    title="Edit todo"
                  >
                    <Edit className="h-4 w-4 text-blue-600" />
                  </button>
                  <button
                    onClick={() => handleDeleteTodo(todo._id)}
                    className="p-1 hover:bg-red-100 rounded transition-colors"
                    title="Delete todo"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-8">
              <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-2">No todos yet</h3>
              <p className="text-slate-600 mb-4">Get started by creating your first todo</p>
              <button 
                onClick={handleAddTodo}
                className="btn btn-primary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Todo
              </button>
            </div>
          )}
        </div>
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

export default Dashboard;
