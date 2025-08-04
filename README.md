# Jancota - Sustainable Farming Solutions

A modern web application for agricultural management and farming solutions.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (running on localhost:27017)
- npm or yarn

### Environment Setup

#### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Copy the environment example file:
   ```bash
   cp env.example .env
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run start:dev
   ```

The backend will be available at `http://localhost:3001`

#### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Copy the environment example file:
   ```bash
   cp env.example .env.local
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## 📁 Project Structure

```
jancota/
├── backend/
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── config/         # Configuration files
│   │   ├── products/       # Products module
│   │   ├── orders/         # Orders module
│   │   └── tasks/          # Tasks module
│   ├── env.example         # Environment variables template
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── auth/           # Authentication pages
│   │   └── dashboard/      # Dashboard pages
│   ├── src/
│   │   └── config/         # Frontend configuration
│   ├── env.example         # Environment variables template
│   └── package.json
└── README.md
```

## 🔧 Environment Variables

### Backend (.env)
```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/jancota

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS Configuration
FRONTEND_URL=http://localhost:3000

# API Configuration
API_PREFIX=api
API_VERSION=v1
```

### Frontend (.env.local)
```env
# Frontend Configuration
NEXT_PUBLIC_APP_NAME=Jancota
NEXT_PUBLIC_APP_DESCRIPTION=Sustainable Farming Solutions

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_API_VERSION=v1
NEXT_PUBLIC_AUTH_ENDPOINTS=/auth

# Environment
NODE_ENV=development
```

## 🗄️ Database

The application uses MongoDB for data storage. Make sure MongoDB is running on your system:

```bash
# Start MongoDB (Ubuntu/Debian)
sudo systemctl start mongod

# Start MongoDB (macOS with Homebrew)
brew services start mongodb-community

# Start MongoDB (Windows)
net start MongoDB
```

## 🔐 Authentication

The application includes a complete authentication system:

- **Registration**: Create new user accounts
- **Login**: Authenticate existing users
- **JWT Tokens**: Secure session management
- **Password Hashing**: Secure password storage (to be implemented)

### Default Admin User
- Username: `admin`
- Password: `password`

## 🛠️ Development

### Backend Commands
```bash
# Start development server
npm run start:dev

# Build for production
npm run build

# Start production server
npm run start:prod

# Run tests
npm run test
```

### Frontend Commands
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint
```

## 📝 API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login user

### Products
- `GET /products` - Get all products
- `POST /products` - Create a new product

### Orders
- `GET /orders` - Get all orders
- `POST /orders` - Create a new order

## 🎨 Features

- **Modern UI**: Clean, responsive design with Tailwind CSS
- **Authentication**: Secure user registration and login
- **Database Integration**: MongoDB with Mongoose ODM
- **Environment Configuration**: Flexible configuration management
- **CORS Support**: Cross-origin resource sharing enabled
- **TypeScript**: Full TypeScript support for type safety

## 🔒 Security

- Environment variables for sensitive data
- CORS configuration for frontend-backend communication
- JWT token-based authentication (ready for implementation)
- Input validation and sanitization

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository. 