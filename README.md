# E-Commerce Platform

Full-stack online store built with React, Node.js/Express, and MySQL.

## Project Structure
```
E_commerce_Platform/
├── backend/        # Express REST API
├── frontend/       # React (Vite) app
└── database/       # SQL schema & seed data
```

## Setup

### 1. Database
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend
```bash
cd backend
# Edit .env — set DB_PASSWORD and JWT_SECRET
npm start
# Runs on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

## Default Admin Account
- Email: `admin@store.com`
- Password: `admin123`

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | — | Register user |
| POST | /api/auth/login | — | Login |
| GET | /api/products | — | List products |
| POST | /api/products | Admin | Create product |
| PUT | /api/products/:id | Admin | Update product |
| DELETE | /api/products/:id | Admin | Delete product |
| POST | /api/orders | User | Place order |
| GET | /api/orders/my | User | My orders |
| GET | /api/orders/:id | User/Admin | Order detail |
| GET | /api/orders | Admin | All orders |
| PATCH | /api/orders/:id/status | Admin | Update status |

## Features
- Product catalog with stock management
- Add to cart with quantity controls
- Checkout with automatic stock deduction
- Order tracking with status history
- Role-based access (Admin/User)
- JWT authentication
