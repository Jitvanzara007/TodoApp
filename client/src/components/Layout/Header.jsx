import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bell,
  Search,
  User,
  Settings,
  LogOut,
  Moon,
  Sun,
  Menu as MenuIcon,
  X
} from 'lucide-react';
import { useKeycloak } from '../../App';
import useAuthStore from '../../stores/authStore';
import { Menu, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import toast from 'react-hot-toast';

const Header = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout, isAdmin } = useAuthStore();

  // Use custom Keycloak hook
  const { keycloak: keycloakInstance, initialized, authenticated } = useKeycloak();

  const navigate = useNavigate();
  const location = useLocation();

  // Determine if using Keycloak or local auth
  const isUsingKeycloak = initialized && authenticated;
  const keycloakRoles = keycloakInstance?.tokenParsed?.realm_access?.roles || [];
  const isKeycloakAdmin = keycloakRoles.includes('realm-admin') || keycloakRoles.includes('admin');

  const currentUser = isUsingKeycloak ? {
    name: keycloakInstance?.tokenParsed?.preferred_username || keycloakInstance?.tokenParsed?.name || 'User',
    email: keycloakInstance?.tokenParsed?.email,
    role: isKeycloakAdmin ? 'admin' : 'user'
  } : user;

  // Check admin status for both auth methods
  const isUserAdmin = isUsingKeycloak ? isKeycloakAdmin : isAdmin();

  const handleLogout = async () => {
    if (isUsingKeycloak) {
      keycloakInstance?.logout();
    } else {
      await logout();
    }
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    // TODO: Implement dark mode functionality
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      // Navigate to appropriate search results page based on current location
      if (location.pathname.startsWith('/admin/users')) {
        navigate(`/admin/users?search=${encodeURIComponent(searchQuery)}`);
      } else if (location.pathname.startsWith('/admin/todos')) {
        navigate(`/admin/todos?search=${encodeURIComponent(searchQuery)}`);
      } else if (location.pathname.startsWith('/admin')) {
        // For admin dashboard, search users
        navigate(`/admin/users?search=${encodeURIComponent(searchQuery)}`);
      } else if (location.pathname === '/todos') {
        navigate(`/todos?search=${encodeURIComponent(searchQuery)}`);
      } else {
        // Default to todos search
        navigate(`/todos?search=${encodeURIComponent(searchQuery)}`);
      }
      setSearchQuery(''); // Clear search after navigation
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Search failed');
    }
  };

  return (
    <header className="bg-white shadow-soft border-b border-slate-200">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left side - Mobile menu button and search */}
          <div className="flex items-center space-x-4">
            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5 text-slate-600" />
              ) : (
                <MenuIcon className="h-5 w-5 text-slate-600" />
              )}
            </button>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="relative hidden sm:block">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder={
                  location.pathname.startsWith('/admin/users') ? "Search users..." :
                  location.pathname.startsWith('/admin') ? "Search users..." :
                  "Search todos..."
                }
                className="input pl-10 pr-10 w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="submit"
                className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-slate-100 rounded-r-lg transition-colors"
              >
                <Search className="h-4 w-4 text-slate-400" />
              </button>
            </form>
          </div>

          {/* Right side - Notifications, user menu, etc. */}
          <div className="flex items-center space-x-4">
            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {isDarkMode ? (
                <Sun className="h-5 w-5 text-slate-600" />
              ) : (
                <Moon className="h-5 w-5 text-slate-600" />
              )}
            </button>

            {/* Notifications */}
            <button className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors">
              <Bell className="h-5 w-5 text-slate-600" />
              <span className="absolute top-1 right-1 h-2 w-2 bg-error-500 rounded-full"></span>
            </button>

            {/* User menu */}
            <Menu as="div" className="relative">
              <Menu.Button className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-100 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="h-8 w-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-slate-900">{currentUser?.name}</p>
                    <p className="text-xs text-slate-500">
                      {currentUser?.role}
                      {isUsingKeycloak && <span className="ml-1 text-orange-500">(Keycloak)</span>}
                    </p>
                  </div>
                </div>
              </Menu.Button>

              <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <Menu.Items className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50">
                  <Menu.Item>
                    {({ active }) => (
                      <Link
                        to="/profile"
                        className={`flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition-colors ${
                          active ? 'bg-slate-100' : ''
                        }`}
                      >
                        <User className="h-4 w-4 mr-3" />
                        Profile
                      </Link>
                    )}
                  </Menu.Item>
                  
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        className={`flex items-center w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition-colors ${
                          active ? 'bg-slate-100' : ''
                        }`}
                      >
                        <Settings className="h-4 w-4 mr-3" />
                        Settings
                      </button>
                    )}
                  </Menu.Item>

                  {isUserAdmin && (
                    <Menu.Item>
                      {({ active }) => (
                        <Link
                          to="/admin"
                          className={`flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition-colors ${
                            active ? 'bg-slate-100' : ''
                          }`}
                        >
                          <Settings className="h-4 w-4 mr-3" />
                          Admin Panel
                        </Link>
                      )}
                    </Menu.Item>
                  )}

                  <div className="border-t border-slate-200 my-1"></div>
                  
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={handleLogout}
                        className={`flex items-center w-full px-4 py-2 text-sm text-error-600 hover:bg-error-50 transition-colors ${
                          active ? 'bg-error-50' : ''
                        }`}
                      >
                        <LogOut className="h-4 w-4 mr-3" />
                        Sign out
                      </button>
                    )}
                  </Menu.Item>
                </Menu.Items>
              </Transition>
            </Menu>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-slate-200 mt-4 pt-4"
          >
            <nav className="space-y-2">
              {/* User navigation */}
              {!isAdmin() && (
                <>
                  <Link
                    to="/dashboard"
                    className="block px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/todos"
                    className="block px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    My Todos
                  </Link>
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                </>
              )}

              {/* Admin navigation */}
              {isUserAdmin && (
                <>
                  <Link
                    to="/admin"
                    className="block px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Admin Dashboard
                  </Link>
                  <Link
                    to="/admin/users"
                    className="block px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Users
                  </Link>
                  <Link
                    to="/admin/todos"
                    className="block px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    All Todos
                  </Link>
                </>
              )}

              <div className="border-t border-slate-200 pt-2 mt-4">
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-error-600 hover:bg-error-50 rounded-lg transition-colors"
                >
                  Sign out {isUsingKeycloak && '(Keycloak)'}
                </button>
              </div>
            </nav>
          </motion.div>
        )}

        {/* Mobile search */}
        <div className="mt-4 sm:hidden">
          <form onSubmit={handleSearch} className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder={
                location.pathname.startsWith('/admin/users') ? "Search users..." :
                location.pathname.startsWith('/admin') ? "Search users..." :
                "Search todos..."
              }
              className="input pl-10 pr-10 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="submit"
              className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-slate-100 rounded-r-lg transition-colors"
            >
              <Search className="h-4 w-4 text-slate-400" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
};

export default Header;
