import Keycloak from 'keycloak-js';

// Keycloak configuration
const keycloakConfig = {
  url: 'http://localhost:8080',
  realm: 'todo-app',
  clientId: 'todo-app-client'
};

// Create singleton Keycloak instance - persist across hot reloads
if (!window.keycloakInstance) {
  try {
    window.keycloakInstance = new Keycloak(keycloakConfig);
    console.log('Keycloak instance created:', window.keycloakInstance);
  } catch (error) {
    console.error('Failed to create Keycloak instance:', error);
    window.keycloakInstance = null;
  }
}

const keycloak = window.keycloakInstance;

export default keycloak;