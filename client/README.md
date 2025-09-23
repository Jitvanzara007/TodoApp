# MERN Todo App Frontend

A modern, responsive React frontend for the MERN Todo application with beautiful UI, role-based access control, and admin dashboard features.

## Features

- 🎨 **Modern UI/UX**: Beautiful, responsive design with Tailwind CSS
- 🔐 **Authentication**: JWT-based auth with refresh token handling
- 👥 **Role-Based Access**: Different views for users and admins
- 📱 **Responsive Design**: Works perfectly on all devices
- 🎭 **Animations**: Smooth animations with Framer Motion
- 📊 **Admin Dashboard**: Comprehensive admin panel with charts
- 🔄 **Real-time Updates**: Toast notifications and state management
- 🎯 **Type Safety**: PropTypes and comprehensive error handling

## Tech Stack

- **Framework**: React 18 with Vite
- **Routing**: React Router DOM
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **HTTP Client**: Axios with interceptors
- **Forms**: React Hook Form
- **Notifications**: React Hot Toast
- **Icons**: Lucide React
- **Charts**: Recharts (ready for implementation)
- **UI Components**: Headless UI

## Project Structure

```
client/
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── AdminRoute.jsx
│   │   ├── Layout/
│   │   │   ├── Layout.jsx
│   │   │   ├── Header.jsx
│   │   │   └── Sidebar.jsx
│   │   └── UI/
│   │       └── LoadingSpinner.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Todos.jsx
│   │   ├── Profile.jsx
│   │   ├── Admin/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminUsers.jsx
│   │   │   └── AdminTodos.jsx
│   │   └── NotFound.jsx
│   ├── stores/
│   │   └── authStore.js
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (>=18)
- npm or yarn
- Backend server running on port 5000

### Installation

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   ```
   http://localhost:5173
   ```

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Key Features

### Authentication
- **Login/Signup**: Beautiful forms with validation
- **JWT Handling**: Automatic token refresh and storage
- **Protected Routes**: Secure navigation based on auth state
- **Role-Based Access**: Different views for users and admins

### User Interface
- **Dashboard**: Personal dashboard with todo statistics
- **Todo Management**: Create, edit, delete, and organize todos
- **Profile**: User profile management
- **Responsive Design**: Works on all screen sizes

### Admin Features
- **Admin Dashboard**: System-wide statistics and charts
- **User Management**: View and manage all users
- **Todo Management**: Oversee all todos across users
- **Analytics**: Comprehensive data visualization

### State Management
- **Zustand Store**: Lightweight state management
- **Persistent Auth**: Auth state persists across sessions
- **API Integration**: Seamless backend communication

## API Integration

The frontend integrates with the backend through a centralized API client:

```javascript
// Authentication
import { authAPI } from '../services/api';
await authAPI.login(credentials);

// Todo management
import { todoAPI } from '../services/api';
await todoAPI.getTodos();

// Admin operations
import { adminAPI } from '../services/api';
await adminAPI.getDashboardStats();
```

## Styling & Theming

### Tailwind Configuration
- **Custom Colors**: Primary, secondary, success, warning, error palettes
- **Typography**: Inter for body, Poppins for headings
- **Animations**: Custom keyframes and transitions
- **Components**: Reusable component classes

### Design System
- **Neumorphism**: Soft, modern card designs
- **Gradients**: Beautiful gradient backgrounds
- **Shadows**: Subtle depth and elevation
- **Responsive**: Mobile-first design approach

## Component Architecture

### Layout Components
- **Layout**: Main app wrapper with sidebar and header
- **Header**: Top navigation with user menu and search
- **Sidebar**: Navigation menu with role-based items

### Page Components
- **Authentication**: Login and signup forms
- **Dashboard**: User dashboard with statistics
- **Todos**: Todo management interface
- **Admin**: Admin-specific pages and controls

### UI Components
- **LoadingSpinner**: Reusable loading indicator
- **ProtectedRoute**: Route protection wrapper
- **AdminRoute**: Admin-only route protection

## Future Enhancements

- [ ] **Real-time Updates**: Socket.IO integration
- [ ] **Drag & Drop**: Todo reordering with react-beautiful-dnd
- [ ] **Charts**: Implement Recharts for admin dashboard
- [ ] **Dark Mode**: Theme switching functionality
- [ ] **PWA**: Progressive Web App features
- [ ] **Offline Support**: Service worker implementation
- [ ] **Testing**: Unit and integration tests
- [ ] **Internationalization**: Multi-language support

## Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

### Deploy to Netlify
```bash
npm run build
# Upload dist folder to Netlify
```

## Environment Variables

Create a `.env` file in the client directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=TodoApp
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Follow the existing code structure
2. Use consistent naming conventions
3. Add proper error handling
4. Include loading states
5. Test on multiple devices
6. Update documentation

## License

MIT License - see LICENSE file for details.
