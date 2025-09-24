# MERN Todo App — Multiuser + RBAC + Admin Dashboard

A comprehensive full-stack Todo application built with the MERN stack, featuring multi-user support, role-based access control (RBAC), and a powerful admin dashboard.


# Quick Start

### Prerequisites
- Node.js (>=18)
- MongoDB (local or Atlas)
- npm 

### 1. Clone the Repository
```bash
git clone <repository-url>
cd todo-mern
```

### 2. Setup Backend
```bash
cd server
npm install
cp env.example .env
# Edit .env with your configuration
npm run dev
```

### 3. Setup Frontend
```bash
cd ../client
npm install
npm run dev
```

### 4. Access the Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## 🔧 Configuration

### Backend Environment Variables
Create a `.env` file in the `server` directory:

```env
MONGODB_URI=mongodb://localhost:27017/todo-mern
ACCESS_TOKEN_SECRET=your-super-secret-access-token-key
REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
COOKIE_SECRET=your-cookie-secret
```

### Frontend Environment Variables
Create a `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=TodoApp
```

## 🔐 Keycloak Integration (Optional)

### Setup Keycloak Server

1. **Install Docker** (if not already installed)

2. **Start Keycloak**
   ```bash
   docker run -p 127.0.0.1:8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin quay.io/keycloak/keycloak:26.3.4 start-dev
   ```

3. **Access Keycloak Admin Console**
   - URL: http://localhost:8080
   - Username: admin
   - Password: admin

4. **Configure Keycloak**
   - Create realm: "todo-app"
   - Create client: "todo-app-client"
   - Client settings:
     - Access Type: public
     - Valid Redirect URIs: http://localhost:5173/*
     - Web Origins: http://localhost:5173

### Authentication Options

The app supports **dual authentication** - both JWT and Keycloak work simultaneously:

#### JWT Authentication (Always Available)
- Traditional email/password login
- Works without any external dependencies
- Existing user accounts continue to work

#### Keycloak Authentication (Optional)
- Enterprise-grade SSO solution
- Social login support
- Advanced user management features
- Requires Keycloak server to be running

## 🧪 Testing Authentication

### JWT-Only Mode (Default)
If Keycloak is not available, the app automatically uses JWT authentication:
1. Start backend: `cd server && npm start`
2. Start frontend: `cd client && npm run dev`
3. Login with existing credentials

### Keycloak Mode (Enhanced)
For full Keycloak integration:

#### Prerequisites
1. **Install Docker**
2. **Start Keycloak Server**:
   ```bash
   docker run -p 127.0.0.1:8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin quay.io/keycloak/keycloak:26.3.4 start-dev
   ```
3. **Configure Keycloak**:
   - Access: http://localhost:8080 (admin/admin)
   - Create realm: "todo-app"
   - Create client: "todo-app-client"
   - Valid redirect URIs: `http://localhost:5173/*`

#### Test Steps
1. **Start Applications**:
   ```bash
   cd server && npm start
   cd client && npm run dev
   ```

2. **Access Login Page**: http://localhost:5173/login

3. **Authentication Options**:
   - **JWT Login**: Use email/password form
   - **Keycloak Login**: Click "Sign in with Keycloak" button

4. **Verify**: Header shows "(Keycloak)" for Keycloak users

### Graceful Fallback
- If Keycloak server is unavailable, app automatically falls back to JWT
- No configuration changes needed
- Existing functionality remains intact
- ✅ Role-based access control

##  API Documentation

### Authentication Endpoints
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Todo Endpoints
- `GET /api/todos` - Get user's todos (with pagination & filters)
- `POST /api/todos` - Create new todo
- `PUT /api/todos/:id` - Update todo
- `DELETE /api/todos/:id` - Delete todo
- `PATCH /api/todos/:id/toggle` - Toggle completion
- `GET /api/todos/stats` - Get user statistics

### Admin Endpoints (Admin only)
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/todos` - Get all todos
- `GET /api/admin/stats` - Get dashboard statistics

## 🎨 User Interface

### User Dashboard
- Personal todo statistics
- Recent todos overview
- Quick actions and shortcuts
- Beautiful gradient design

### Admin Dashboard
- System-wide statistics
- User management interface
- Todo analytics and charts
- Real-time activity monitoring

### Todo Management
- Create todos with categories and priorities
- Set due dates and add tags
- Search and filter functionality
- Drag-and-drop organization (ready for implementation)




  







## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.


