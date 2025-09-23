# MERN Todo App — Multiuser + RBAC + Admin Dashboard

A comprehensive full-stack Todo application built with the MERN stack, featuring multi-user support, role-based access control (RBAC), and a powerful admin dashboard.

## 🚀 Features

### Core Features
- ✅ **Multi-user Support**: Each user has their own todos
- 🔐 **JWT Authentication**: Secure login with refresh tokens
- 👥 **Role-Based Access Control**: Admin and User roles
- 📝 **Full Todo CRUD**: Create, read, update, delete todos
- 🏷️ **Todo Organization**: Categories, priorities, tags, due dates
- 📊 **Admin Dashboard**: Comprehensive system analytics
- 👤 **User Management**: Admin can manage all users
- 📱 **Responsive Design**: Works on all devices

### Advanced Features
- 🔄 **Auto Token Refresh**: Seamless authentication experience
- 🎨 **Modern UI/UX**: Beautiful design with animations
- 📈 **Analytics**: Charts and statistics for admins
- 🔍 **Search & Filter**: Advanced todo filtering
- 🏃‍♂️ **Real-time Updates**: Toast notifications
- 🛡️ **Security**: Rate limiting, input validation, CORS
- 📦 **Modular Architecture**: Clean, scalable code structure

## 🛠️ Tech Stack

### Backend
- **Node.js** (>=18) with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcrypt** for password hashing
- **Joi** for validation
- **Helmet** for security

### Frontend
- **React 18** with Vite
- **React Router** for navigation
- **Zustand** for state management
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Axios** for API calls
- **React Hook Form** for forms

## 📁 Project Structure

```
todo-mern/
├── server/                 # Backend (Node.js/Express)
│   ├── src/
│   │   ├── config/        # Database configuration
│   │   ├── controllers/   # Route controllers
│   │   ├── middlewares/   # Auth & RBAC middleware
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # API routes
│   │   ├── utils/         # Utilities (JWT, validation)
│   │   └── index.js       # Server entry point
│   ├── package.json
│   └── README.md
├── client/                 # Frontend (React)
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── stores/        # Zustand stores
│   │   ├── services/      # API client
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # React entry point
│   ├── package.json
│   └── README.md
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (>=18)
- MongoDB (local or Atlas)
- npm or yarn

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

## 📚 API Documentation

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

## 🔐 Security Features

- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Security**: Short-lived access tokens + long-lived refresh tokens
- **HttpOnly Cookies**: Secure refresh token storage
- **Rate Limiting**: Prevents brute force attacks
- **Input Validation**: Comprehensive validation with Joi
- **CORS Protection**: Configurable origins
- **Helmet**: Security headers
- **RBAC**: Role-based access control

## 📊 Database Schema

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

## 🚀 Deployment

### Backend Deployment
1. **Render/Railway/Heroku**:
   ```bash
   cd server
   npm install
   npm start
   ```

2. **Environment Variables**: Set all required env vars in your hosting platform

3. **Database**: Use MongoDB Atlas for production

### Frontend Deployment
1. **Vercel**:
   ```bash
   cd client
   npm run build
   vercel --prod
   ```

2. **Netlify**:
   ```bash
   cd client
   npm run build
   # Upload dist folder to Netlify
   ```

## 🧪 Testing

### Backend Testing
```bash
cd server
npm test
```

### Frontend Testing
```bash
cd client
npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Development Roadmap

- [ ] **Real-time Features**: Socket.IO integration
- [ ] **Advanced Charts**: Implement Recharts for admin dashboard
- [ ] **Drag & Drop**: Todo reordering functionality
- [ ] **Dark Mode**: Theme switching
- [ ] **PWA Support**: Progressive Web App features
- [ ] **Offline Support**: Service worker implementation
- [ ] **Testing**: Comprehensive test suite
- [ ] **Internationalization**: Multi-language support
- [ ] **Mobile App**: React Native version

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - Frontend framework
- [Express.js](https://expressjs.com/) - Backend framework
- [MongoDB](https://www.mongodb.com/) - Database
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Framer Motion](https://www.framer.com/motion/) - Animations

## 📞 Support

If you have any questions or need help, please:
- Open an issue on GitHub
- Check the documentation in each folder
- Review the API documentation

---

**Happy Coding! 🎉**
