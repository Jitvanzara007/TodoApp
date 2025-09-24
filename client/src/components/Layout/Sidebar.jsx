import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  BarChart3,
  Settings,
  User,
  LogOut
} from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import { useKeycloak } from '../../App';

const Sidebar = () => {
  const { isAdmin } = useAuthStore();
  const { keycloak: keycloakInstance, initialized, authenticated } = useKeycloak();

  // Determine admin status for both auth methods
  const isUsingKeycloak = initialized && authenticated;
  const keycloakRoles = keycloakInstance?.tokenParsed?.realm_access?.roles || [];
  const keycloakClientRoles = keycloakInstance?.tokenParsed?.resource_access?.['todo-app']?.roles || [];
  const allKeycloakRoles = [...keycloakRoles, ...keycloakClientRoles];
  const email = keycloakInstance?.tokenParsed?.email;
  const isKeycloakAdmin = allKeycloakRoles.includes('realm-admin') ||
                        allKeycloakRoles.includes('admin') ||
                        allKeycloakRoles.includes('ADMIN') ||
                        allKeycloakRoles.includes('manage-users') ||
                        allKeycloakRoles.includes('view-users') ||
                        email === 'admin@example.com';
  const isUserAdmin = isUsingKeycloak ? isKeycloakAdmin : isAdmin();

  const userNavItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/todos', icon: CheckSquare, label: 'My Todos' },
    { to: '/profile', icon: User, label: 'Profile' },
  ];

  const adminNavItems = [
    { to: '/admin', icon: BarChart3, label: 'Admin Dashboard', exact: true },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/todos', icon: CheckSquare, label: 'All Todos' },
  ];

  const NavItem = ({ to, icon: Icon, label, exact }) => (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
          isActive
            ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`
      }
      end={exact}
    >
      {({ isActive }) => (
        <>
          <Icon className={`h-5 w-5 ${isActive ? 'text-primary-600' : 'text-slate-500'}`} />
          <span>{label}</span>
          {isActive && (
            <motion.div
              layoutId="activeIndicator"
              className="absolute right-0 top-0 bottom-0 w-1 bg-primary-600 rounded-l-full"
              initial={false}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
          )}
        </>
      )}
    </NavLink>
  );

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:bg-white lg:border-r lg:border-slate-200">
      <div className="flex flex-col flex-grow pt-8 pb-4 overflow-y-auto">
        {/* Logo */}
        <div className="flex items-center flex-shrink-0 px-6 mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="flex items-center space-x-3"
          >
            <div className="h-8 w-8 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg flex items-center justify-center">
              <CheckSquare className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient">TodoApp</span>
          </motion.div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-2">
          {!isUserAdmin && (
            <div className="space-y-1">
              {userNavItems.map((item) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + userNavItems.indexOf(item) * 0.1 }}
                >
                  <NavItem {...item} />
                </motion.div>
              ))}
            </div>
          )}

          {/* Admin section */}
          {isUserAdmin && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="pt-6"
            >
              <div className="px-4 mb-3">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Admin
                </h3>
              </div>
              <div className="space-y-1">
                {adminNavItems.map((item) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + adminNavItems.indexOf(item) * 0.1 }}
                  >
                    <NavItem to={item.to} icon={item.icon} label={item.label} exact={item.exact} />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </nav>

        {/* Bottom section */}
        <div className="flex-shrink-0 px-4 pt-4 border-t border-slate-200">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="space-y-2"
          >
            <button className="flex items-center space-x-3 w-full px-4 py-3 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-all duration-200">
              <Settings className="h-5 w-5 text-slate-500" />
              <span>Settings</span>
            </button>
          </motion.div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
