# MERN User Authentication System

A clean, beginner-friendly User Authentication System built with the **MERN stack** (MongoDB Atlas, Express, React + Vite, Node.js), **JWT** (1-hour expiry), **bcrypt**, and **role-based access control** (`user` and `admin`).

## Features

- User registration (`POST /api/auth/register`) with server-side validation and duplicate email rejection
- Password hashing with `bcryptjs` (plain passwords are never stored or returned)
- Login (`POST /api/auth/login`) issuing a signed JWT valid for 1 hour
- Protected profile route (`GET /api/auth/me`) and protected dashboard
- Admin-only route (`GET /api/admin/users`) and Admin Panel showing all registered users
- Automatic logout with a clear message when the JWT expires
- Logout button that clears the token and redirects to `/login`
- Responsive plain CSS interface with loading states and inline errors
- Deployment-ready config: `vercel.json` SPA rewrites for Vercel and `start` script for Render

## Folder Structure

```text
user-authentication/
├── .gitignore
├── README.md
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── User.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── adminController.js
│   └── routes/
│       ├── authRoutes.js
│       └── adminRoutes.js
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vercel.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── axios.js
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   └── AdminRoute.jsx
        └── pages/
            ├── Signup.jsx
            ├── Login.jsx
            ├── Dashboard.jsx
            └── Admin.jsx
```

## Quick Start (Local)

### 1. Backend (`/server`)
```bash
cd server
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# Fill in MONGO_URI, JWT_SECRET, CLIENT_URL=http://localhost:5173, PORT=5000
npm run dev
```

### 2. Frontend (`/client`)
```bash
cd client
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# Set VITE_API_URL=http://localhost:5000
npm run dev
```

Open `http://localhost:5173`.
