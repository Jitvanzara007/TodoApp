import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, CheckSquare, TrendingUp, Activity, User, Mail, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { adminAPI } from '../../services/api';
import useAuthStore from '../../stores/authStore';

const AdminDashboard = () => {
   const [stats, setStats] = useState(null);
   const [users, setUsers] = useState([]);
   const [isLoading, setIsLoading] = useState(true);
   const { user } = useAuthStore();

   useEffect(() => {
     if (user) {
       fetchDashboardData();
       // Set up polling for real-time updates
       const interval = setInterval(fetchDashboardData, 30000); // Update every 30 seconds
       return () => clearInterval(interval);
     }
   }, [user]);

   const fetchDashboardData = async () => {
     try {
       const [statsResponse, usersResponse] = await Promise.all([
         adminAPI.getDashboardStats(),
         adminAPI.getUsers({ limit: 10 }) // Get first 10 users
       ]);

       setStats(statsResponse.data);
       setUsers(usersResponse.data.users || []);
     } catch (error) {
       console.error('Failed to fetch dashboard data:', error);
     } finally {
       setIsLoading(false);
     }
   };

   if (isLoading) {
     return (
       <div className="flex items-center justify-center h-64">
         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
       </div>
     );
   }

   return (
     <div className="space-y-8">
       <motion.div
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.5 }}
       >
         <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
         <p className="text-slate-600 mt-2">System overview and analytics</p>
       </motion.div>

       {/* Stats overview */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {[
           { title: 'Total Users', value: stats?.overview?.totalUsers || 0, icon: Users, color: 'primary' },
           { title: 'Local Users', value: stats?.overview?.localUsers || 0, icon: Users, color: 'info' },
           { title: 'Keycloak Users', value: stats?.overview?.keycloakUsers || 0, icon: Users, color: 'warning' },
           { title: 'Total Todos', value: stats?.overview?.totalTodos || 0, icon: CheckSquare, color: 'success' },
           { title: 'Completed', value: stats?.todoStats?.completed || 0, icon: TrendingUp, color: 'success' },
           { title: 'Completion Rate', value: `${stats?.overview?.completionRate || 0}%`, icon: Activity, color: 'warning' },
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-4 sm:p-6"
        >
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-4">Todo Status Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Completed', value: stats?.todoStats?.completed || 0, color: '#10B981' },
                  { name: 'Pending', value: stats?.todoStats?.pending || 0, color: '#F59E0B' }
                ]}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={70}
                fill="#8884d8"
                dataKey="value"
              >
                {[
                  { name: 'Completed', value: stats?.todoStats?.completed || 0, color: '#10B981' },
                  { name: 'Pending', value: stats?.todoStats?.pending || 0, color: '#F59E0B' }
                ].map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card p-4 sm:p-6"
        >
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-4">Category Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats?.categoryStats || []} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="_id"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Users overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card p-4 sm:p-6"
      >
        <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-4">Recent Users</h3>
        <div className="space-y-4">
          {users.length > 0 ? users.slice(0, 5).map((user, index) => (
            <motion.div
              key={user._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-slate-50 rounded-lg gap-3"
            >
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="h-5 w-5 text-primary-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-slate-900 font-medium truncate">{user.name}</p>
                  <p className="text-sm text-slate-600 flex items-center truncate">
                    <Mail className="h-3 w-3 mr-1 flex-shrink-0" />
                    {user.email}
                  </p>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-sm text-slate-600">Joined</p>
                <p className="text-sm font-medium text-slate-900">
                  {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>
            </motion.div>
          )) : (
            <p className="text-slate-500 text-center py-8">No users found</p>
          )}
        </div>
      </motion.div>

      {/* Top users by todo count */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card p-4 sm:p-6"
      >
        <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-4">Top Users by Todo Count</h3>
        <div className="space-y-4">
          {stats?.topUsers && stats.topUsers.length > 0 ? stats.topUsers.map((user, index) => (
            <motion.div
              key={user._id || index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-slate-50 rounded-lg gap-3"
            >
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 bg-secondary-100 rounded-full flex items-center justify-center text-sm font-medium text-secondary-600 flex-shrink-0">
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-slate-900 font-medium truncate">{user.name}</p>
                  <p className="text-sm text-slate-600 truncate">{user.email}</p>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-sm text-slate-600">Todos: {user.todoCount}</p>
                <p className="text-sm font-medium text-slate-900">
                  {user.completedCount} completed ({user.completionRate}%)
                </p>
              </div>
            </motion.div>
          )) : (
            <p className="text-slate-500 text-center py-8">No user data available</p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
