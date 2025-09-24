import { Navigate } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';
import { useKeycloak } from '../../App';

const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuthStore();
  const { initialized, authenticated: keycloakAuthenticated, keycloak } = useKeycloak();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="spinner w-8 h-8"></div>
      </div>
    );
  }

  // Check authentication (JWT or Keycloak)
  const isUserAuthenticated = isAuthenticated || (initialized && keycloakAuthenticated);

  if (!isUserAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check admin status (JWT or Keycloak)
  const keycloakRoles = keycloak?.tokenParsed?.realm_access?.roles || [];
  const keycloakClientRoles = keycloak?.tokenParsed?.resource_access?.['todo-app']?.roles || [];
  const allKeycloakRoles = [...keycloakRoles, ...keycloakClientRoles];
  const email = keycloak?.tokenParsed?.email;

  console.log('AdminRoute - Keycloak roles:', { keycloakRoles, keycloakClientRoles, allKeycloakRoles, email });

  const isKeycloakAdmin = allKeycloakRoles.includes('realm-admin') ||
                        allKeycloakRoles.includes('admin') ||
                        allKeycloakRoles.includes('ADMIN') ||
                        allKeycloakRoles.includes('manage-users') ||
                        allKeycloakRoles.includes('view-users') ||
                        email === 'admin@example.com';
  const isUserAdmin = isAdmin() || isKeycloakAdmin;

  console.log('AdminRoute - Admin detection:', { isKeycloakAdmin, isUserAdmin, isAdmin: isAdmin() });

  if (!isUserAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default AdminRoute;
