import { Navigate, useLocation } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';
import { useKeycloak } from '../../App';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore();
  const { initialized, authenticated: keycloakAuthenticated } = useKeycloak();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="spinner w-8 h-8"></div>
      </div>
    );
  }

  // Check both JWT and Keycloak authentication
  const isUserAuthenticated = isAuthenticated || (initialized && keycloakAuthenticated);

  if (!isUserAuthenticated) {
    // Redirect to login with the current location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
