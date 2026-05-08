# Gym Management Admin Panel

## Overview
This is a full-stack Gym Management System built with:
- **Backend**: NestJS (with in-memory mock data for phase 1)
- **Frontend**: React, Vite, Tailwind CSS v3, shadcn/ui

## Features Built in Phase 1
- **Authentication**: JWT-based mock login.
- **Dashboard**: Real-time stats calculation based on mock data (Active Members, Fee Collected, Pending Dues, etc.), recent fee payments, and expiring memberships alerts.
- **REST APIs**: Full CRUD APIs for Members, Trainers, Fees, Supplements, and Attendance are implemented on the backend.

## How to Run

### 1. Start the Backend Server
```bash
cd backend
npm install
npm run start
```
The backend will run on `http://localhost:3000`.

### 2. Start the Frontend Server
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on the port provided by Vite (usually `http://localhost:5173`).

### 3. Login
- **Email**: `admin@gym.com`
- **Password**: `password123`

## Next Steps
The core architecture, routing, API layer, and dashboard are fully functional. In the next phases, we will build out the individual frontend UI pages for Members, Trainers, Fees, and Supplements using the ready-to-use backend endpoints.
