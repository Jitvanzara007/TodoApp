import { useEffect, createContext, useContext, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import keycloak from './keycloak';
import useAuthStore from './stores/authStore';

// Create Keycloak context
const KeycloakContext = createContext(null);

// Global Keycloak state to persist across hot reloads
let globalKeycloakState = {
  keycloak: null,
  initialized: false,
  authenticated: false
};

// Custom Keycloak provider
const KeycloakProvider = ({ children }) => {
  const [keycloakState, setKeycloakState] = useState(globalKeycloakState);

  useEffect(() => {
    // Only initialize if not already done globally
    if (keycloak && !globalKeycloakState.initialized) {
      console.log('Initializing Keycloak globally...');
      globalKeycloakState.initialized = true;

      // Initialize Keycloak manually with session checking
      keycloak.init({
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
        checkLoginIframe: false,
        pkceMethod: 'S256'
      }).then(async (authenticated) => {
        console.log('Keycloak initialized successfully, authenticated:', authenticated);

        if (authenticated && keycloak.tokenParsed) {
          // User is authenticated with Keycloak, sync with backend
          try {
            const response = await fetch('/api/auth/keycloak', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${keycloak.token}`
              },
              body: JSON.stringify(keycloak.tokenParsed)
            });

            if (response.ok) {
              const data = await response.json();
              console.log('Backend sync successful:', data);
              console.log('User data from backend:', data.user);

              // Store JWT tokens from backend
              localStorage.setItem('accessToken', data.accessToken);
              if (data.refreshToken) {
                // Store refresh token if needed
              }

              // Update auth store with user data directly
              useAuthStore.getState().setUserData(data.user);
            } else {
              console.error('Backend sync failed:', response.status);
              const errorData = await response.json();
              console.error('Backend sync error details:', errorData);
            }
          } catch (error) {
            console.error('Error syncing with backend:', error);
          }
        }

        globalKeycloakState = {
          keycloak,
          initialized: true,
          authenticated
        };
        setKeycloakState(globalKeycloakState);
      }).catch((error) => {
        console.error('Keycloak initialization failed:', error);
        globalKeycloakState = {
          keycloak: null,
          initialized: true,
          authenticated: false
        };
        setKeycloakState(globalKeycloakState);
      });
    } else if (globalKeycloakState.initialized) {
      // Use existing global state
      setKeycloakState(globalKeycloakState);
    }
  }, []);

  return (
    <KeycloakContext.Provider value={keycloakState}>
      {children}
    </KeycloakContext.Provider>
  );
};

// Custom hook to use Keycloak
export const useKeycloak = () => {
  const context = useContext(KeycloakContext);
  if (!context) {
    throw new Error('useKeycloak must be used within a KeycloakProvider');
  }
  return context;
};

// Components
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import AdminRoute from './components/Auth/AdminRoute';
import LoadingSpinner from './components/UI/LoadingSpinner';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Todos from './pages/Todos';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminUsers from './pages/Admin/AdminUsers';
import AdminTodos from './pages/Admin/AdminTodos';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

const AppContent = () => {
  const { initializeAuth, isLoading } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            {/* User routes */}
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="todos" element={<Todos />} />
            <Route path="profile" element={<Profile />} />

            {/* Admin routes */}
            <Route path="admin" element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } />
            <Route path="admin/users" element={
              <AdminRoute>
                <AdminUsers />
              </AdminRoute>
            } />
            <Route path="admin/todos" element={
              <AdminRoute>
                <AdminTodos />
              </AdminRoute>
            } />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#fff',
              color: '#374151',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
              border: '1px solid #e5e7eb',
              borderRadius: '0.75rem',
              padding: '16px',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
    </Router>
  );
};

function App() {
  // Check if Keycloak is available and properly configured
  const keycloakAvailable = keycloak && typeof keycloak.init === 'function';

  console.log('Keycloak available:', keycloakAvailable, 'Instance:', keycloak);

  if (!keycloakAvailable) {
    console.log('Keycloak not available, using JWT-only authentication');
    return <AppContent />;
  }

  return (
    <KeycloakProvider>
      <AppContent />
    </KeycloakProvider>
  );
}

export default App;
