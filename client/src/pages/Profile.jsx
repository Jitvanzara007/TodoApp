import { motion } from 'framer-motion';
import { User, Mail, Calendar, Shield } from 'lucide-react';
import useAuthStore from '../stores/authStore';

const Profile = () => {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">Profile</h1>
        <p className="text-slate-600 mt-2">Manage your account settings</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-8"
      >
        <div className="flex items-start space-x-6">
          <div className="h-20 w-20 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
            <User className="h-10 w-10 text-white" />
          </div>
          
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">{user?.name}</h2>
            <p className="text-slate-600 mb-6">{user?.email}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-slate-400" />
                <div>
                  <p className="text-sm font-medium text-slate-600">Email</p>
                  <p className="text-slate-900">{user?.email}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Shield className="h-5 w-5 text-slate-400" />
                <div>
                  <p className="text-sm font-medium text-slate-600">Role</p>
                  <p className="text-slate-900 capitalize">{user?.role}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-slate-400" />
                <div>
                  <p className="text-sm font-medium text-slate-600">Member since</p>
                  <p className="text-slate-900">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card p-6"
      >
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Account Settings</h3>
        <div className="space-y-4">
          <button className="btn btn-primary">
            Edit Profile
          </button>
          <button className="btn btn-secondary">
            Change Password
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
