<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Fuji Plus ERP (React + Express + MongoDB)

This repository contains a Vite React frontend and an Express/MongoDB backend.

## Prerequisites
- Node.js 18+
- MongoDB (local or cloud)

## Backend (API)

1) Create `backend/.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fuji-plus-erp
CORS_ORIGIN=http://localhost:5173
```

2) Install and run:

```
cd backend
npm install
npm run start
```

API routes:
- /warehouses
- /products
- /accounts
- /treasuries
- /billOfMaterials
- /workOrders
- /transactions

## Frontend (Web)

1) Create `.env` in project root:

```
VITE_API_BASE_URL=http://localhost:5000
```

2) Install and run:

```
npm install
npm run dev
```

## Summary of Changes

- **Backend:**
    - Hardened the server with `helmet`, `cors`, `express-rate-limit`, and `morgan`.
    - Added a `Treasury` model and CRUD routes.
    - Updated the `Warehouse` model to include a `manager` field.
- **Frontend:**
    - Removed all mock data and connected the application to the backend API.
    - Implemented full CRUD functionality for `Warehouses`, `Products`, and `Treasuries`.
    - Fixed various bugs and layout issues.