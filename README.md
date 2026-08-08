# Gym Management System

> **Smart Gym Management. Simplified Operations.**

A full-stack gym management platform designed to help gyms manage members, trainers, memberships, payments, attendance, supplements, and operational reporting from a centralized dashboard.

---

## 🎥 Project Demo

**[▶ Watch the Full Gym Management System Demo](https://youtu.be/nT8Uuf6xMk0)**

A complete walkthrough demonstrating the dashboard, member management, trainer management, payments, attendance, reports, and other core workflows.

---

# 🎯 Project Overview

Managing gym operations manually can make it difficult to track memberships, payments, attendance, and pending dues efficiently.

The Gym Management System brings these workflows together into a single administrative platform.

The core workflow connects:

**Member → Membership → Payment → Attendance → Dues → Reports**

---

## 🛠️ Tech Stack

### 🎨 Frontend
- **Framework:** [React 19](https://react.dev/) (`react`, `react-dom` v19.2)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Build Tool & Dev Server:** [Vite](https://vitejs.dev/)
- **Routing:** [React Router DOM](https://reactrouter.com/) (v7.14)
- **Styling & UI:** [Tailwind CSS](https://tailwindcss.com/) (v3.4) & [Shadcn UI](https://ui.shadcn.com/) / [Radix UI primitives](https://www.radix-ui.com/)
- **Icons & Animations:** [Lucide React](https://lucide.dev/) & [Framer Motion](https://www.framer.com/motion/)
- **HTTP Client:** [Axios](https://axios-http.com/)

### ⚙️ Backend
- **Framework:** [NestJS](https://nestjs.com/) (v11.0)
- **Runtime:** Node.js & Express platform
- **Database & ORM:** PostgreSQL / Supabase with [TypeORM](https://typeorm.io/)
- **Authentication & Security:** JWT (JSON Web Tokens) & Bcrypt
- **Mailing:** Nodemailer (Automated payment alerts & reminders)

---

## 🚀 How to Run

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
The frontend will run on `http://localhost:5173`.

### 3. Default Admin Credentials
- **Username / Email:** `nandakumarcb7@gmail.com`
- **Password:** `password123`

---

# ✨ Key Features

## 📊 Dashboard
A centralized operational dashboard providing an overview of the gym.
- Total members, Active members, and Inactive members
- Fee collection & pending dues statistics
- Expiring memberships alerts & recent payment history
- Attendance insights & operational statistics

## 👥 Member Management
Manage the complete member lifecycle from registration to membership status.
- Add and update member profiles
- Track membership plans and expiry dates
- Active/inactive member search and filtering
- Member payment history and attendance records
- Soft deletion of member records

## 🏋️ Trainer Management
Centralized trainer management for gym administrators.
- Add and manage trainers
- Trainer profiles & contact information
- Trainer activity tracking

## 💳 Membership & Payment Management
Manage membership fees and payment records from a centralized system.
- Record membership payments & partial payments
- Calculate pending dues automatically
- Overdue payment identification and tracking

## ⚠️ Overdue Payment Management
Identifies members with outstanding payments and alerts administrators.
- View members with pending dues
- Outstanding amounts & overdue period tracking

## 🔔 Notifications
Provides alerts for overdue payments, expiring memberships, and member activity.

## 🏃 Attendance Management
Track member check-ins and maintain attendance records.

## 💊 Supplement Management
Manage supplements and gym-related products from the administration panel.

## 📈 Reports & Analytics
Comprehensive reports covering member growth, revenue collection, pending dues, and attendance.

---

# 🔄 Core Workflows

## Member Registration

```text
New Member
    ↓
Member Information
    ↓
Membership Plan
    ↓
Membership Activation
    ↓
Member Added to System
```
