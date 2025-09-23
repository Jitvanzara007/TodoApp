# MERN Todo App Backend

A robust Node.js/Express backend for a multi-user Todo application with Role-Based Access Control (RBAC) and admin dashboard features.

## Features

- 🔐 JWT-based authentication with refresh tokens
- 👥 Multi-user support with role-based access control
- 📝 Full CRUD operations for todos
- 🛡️ Admin dashboard with comprehensive statistics
- 🔒 Secure password hashing with bcrypt
- 📊 Advanced MongoDB aggregations for analytics
- 🚀 Rate limiting and security middleware
- ✅ Input validation with Joi
- 🍪 HttpOnly cookies for refresh tokens

## Tech Stack

- **Runtime**: Node.js (>=18)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + bcrypt
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate limiting

## Project Structure

```
server/
├── src/
│   ├── config/
│   │   └── db.js              # Database connection
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   ├── todoController.js  # Todo CRUD operations
│   │   └── adminController.js # Admin dashboard & user management
│   ├── middlewares/
│   │   ├── auth.js            # JWT authentication middleware
│   │   └── rbac.js            # Role-based access control
│   ├── models/
│   │   ├── User.js            # User schema
│   │   └── Todo.js            # Todo schema
│   ├── routes/
│   │   ├── authRoutes.js      # Authentication routes
│   │   ├── todoRoutes.js      # Todo management routes
│   │   └── adminRoutes.js     # Admin-only routes
│   ├── utils/
│   │   ├── jwt.js             # JWT utilities
│   │   └── validators.js      # Input validation schemas
│   └── index.js               # Main server file
├── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Todo Management
- `GET /api/todos` - Get user's todos (with pagination & filters)
- `GET /api/todos/:id` - Get single todo
- `POST /api/todos` - Create new todo
- `PUT /api/todos/:id` - Update todo
- `DELETE /api/todos/:id` - Delete todo
- `PATCH /api/todos/:id/toggle` - Toggle todo completion
- `PATCH /api/todos/:id/archive` - Archive todo
- `GET /api/todos/stats` - Get user's todo statistics

### Admin Routes
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:id` - Get single user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/todos` - Get all todos
- `GET /api/admin/stats` - Get dashboard statistics

## Installation & Setup

1. **Clone and navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/todo-mern
   ACCESS_TOKEN_SECRET=your-super-secret-access-token-key
   REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   COOKIE_SECRET=your-cookie-secret
   ```

4. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## Database Models

### User Model
```javascript
{
  name: String (required, 2-50 chars),
  email: String (required, unique, validated),
  password: String (required, min 6 chars, hashed),
  role: String (enum: ['user', 'admin'], default: 'user'),
  isActive: Boolean (default: true),
  avatar: String,
  lastLogin: Date,
  refreshTokens: [Object],
  createdAt: Date,
  updatedAt: Date
}
```

### Todo Model
```javascript
{
  title: String (required, max 200 chars),
  description: String (max 1000 chars),
  completed: Boolean (default: false),
  user: ObjectId (ref: 'User', required),
  tags: [String] (max 10, 30 chars each),
  priority: String (enum: ['low', 'medium', 'high']),
  dueDate: Date,
  completedAt: Date,
  category: String (enum: ['personal', 'work', 'shopping', 'health', 'other']),
  isArchived: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

## Security Features

- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Security**: Short-lived access tokens (15m) + long-lived refresh tokens (7d)
- **HttpOnly Cookies**: Refresh tokens stored securely
- **Rate Limiting**: 100 requests/15min general, 5 requests/15min auth
- **Input Validation**: Comprehensive validation with Joi
- **CORS Protection**: Configurable origins
- **Helmet**: Security headers
- **Error Handling**: Secure error responses

## Development

### Scripts
```bash
npm run dev     # Start with nodemon
npm start       # Start production server
npm test        # Run tests
```

### Health Check
Visit `http://localhost:5000/health` to verify server status.

## Next Steps

The backend is now ready! Next, you'll want to:

1. Set up the React frontend
2. Connect the frontend to these APIs
3. Implement the admin dashboard with charts
4. Add real-time features (optional)
5. Deploy to production

## API Usage Examples

### Authentication
```javascript
// Signup
POST /api/auth/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}

// Login
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Todo Management
```javascript
// Create todo
POST /api/todos
Authorization: Bearer <access_token>
{
  "title": "Complete project",
  "description": "Finish the MERN todo app",
  "priority": "high",
  "category": "work",
  "tags": ["urgent", "project"]
}
```

### Admin Operations
```javascript
// Get dashboard stats
GET /api/admin/stats
Authorization: Bearer <admin_access_token>
```

## Contributing

1. Follow the existing code structure
2. Add proper error handling
3. Include input validation
4. Write tests for new features
5. Update documentation
