# Gym Management System

> **Smart Gym Management. Simplified Operations.**

A full-stack gym management platform designed to centralize and automate core gym operations, providing administrators with complete operational control across members, memberships, fee collection, attendance, trainers, inventory, notifications, and analytics.

---

## 🎥 Project Demo

**[▶ Watch the Full Gym Management System Demo](https://youtu.be/Am7xllK1dHU)**

A complete walkthrough of the application demonstrating the dashboard, member management, trainer management, payments, attendance, reports, notifications, and other core business workflows.

---

## 🎯 Project Overview

Managing gym operations manually can make it difficult for administrators to track:
- Membership statuses and expiration dates
- Payment collection and partial payments
- Outstanding balances and overdue fees
- Daily member attendance and check-ins
- Member activity history and records

The **Gym Management System** addresses these operational challenges by consolidating all core administrative functions into a unified, single-window management platform.

### Core Data & Operational Flow
```text
Member ➔ Membership Plan ➔ Fee Payment ➔ Attendance Tracking ➔ Overdue Management ➔ Reports & Analytics
```

---

## ✨ Key Features

### 📊 Dashboard & Analytics
Provides administrators with real-time operational metrics and actionable insights.
- **Total Members & Active Status**: Instant count of total, active, and inactive members.
- **Monthly Revenue Metrics**: Total fee collections and financial indicators for the current cycle.
- **Pending Dues Tracking**: Highlights outstanding balances across overdue accounts.
- **Membership Expiry Alerts**: Flags accounts requiring renewal or follow-up.
- **Recent Payment Feed**: Shows latest fee transactions with payment type indicators.
- **Attendance Insights & Statistics**: Displays daily member check-in trends.

### 👥 Member Management
End-to-end lifecycle management for gym members.
- **Member Registration**: Streamlined onboarding with personal info and plan allocation.
- **Member Profiles**: Comprehensive profiles including contact data, age, gender, and status.
- **Membership Plan Tracking**: Real-time tracking of active plans and validity periods.
- **Search & Filtering**: Quick search by name or contact number with status filters.
- **Payment & Attendance History**: View complete historical transactions and check-ins.
- **Soft Deletion**: Secure archive and record management without losing historical context.

### 🏋️ Trainer Management
Centralized directory for managing personal trainers and gym staff.
- **Trainer Profiles**: Comprehensive trainer records including specialties and contact details.
- **Specialty Tracking**: Allocate specialization badges (e.g., Bodybuilding, Crossfit, Cardio).
- **Activity & Status Management**: Track active/inactive status and trainer assignments.

### 💳 Membership & Payment Management
Flexible fee recording and financial tracking.
- **Payment Processing**: Record membership fees across Cash, UPI / GPay, Card, and Bank Transfer.
- **Partial Payment Support**: Track split or partial fee payments with remaining balance calculation.
- **Registration Fee Tracking**: Separate tracking for one-time registration vs. recurring monthly dues.
- **Payment History Log**: Complete audit trail of past fee transactions and receipt references.

### ⚠️ Overdue Payment Management
Automated tracking and tracking for pending member dues.
- **Pending Dues List**: Dedicated list of members with overdue membership fees.
- **Automatic Balance Calculation**: Calculates exact remaining balance per member.
- **Delay Period Indicators**: Displays exact number of days late with status alerts.
- **Direct Payment Actions**: Single-click "Mark as Paid" action to clear member dues.

### 🔔 Notifications & Alerts
Proactive administrative notifications.
- **Overdue Payment Alerts**: Real-time system notifications for overdue accounts.
- **Membership Expiry Alerts**: Reminders for upcoming membership renewals.
- **Modal Notifications**: Daily alert popups summarizing total pending amounts and overdue counts.

### 🏃 Attendance Management
Efficient check-in tracking and attendance auditing.
- **Member Check-Ins**: Quick recording of daily member visits.
- **Attendance History**: Log of past check-in timestamps per member.
- **Attendance Insights**: Operational visibility into peak gym usage.

### 💊 Supplement & Product Inventory
Product and inventory catalog management.
- **Product Registry**: Record supplement items, stock levels, and pricing.
- **Inventory Valuation**: Track overall supplement stock value from the dashboard.

### 📈 Reports & Analytics
Data export and business intelligence tools.
- **Member Registry Reports**: Complete exportable listing of all gym members.
- **Monthly Revenue Reports**: Financial breakdown grouped by month and payment method.
- **Visual Revenue Trend Chart**: Interactive 6-month revenue bar chart visualization.
- **Excel/CSV Data Export**: One-click export for member directories and payment receipts.

---

## 🔄 Core Workflows

### Member Registration Workflow
```text
New Member
    │
    ▼
Member Information Entry
    │
    ▼
Membership Plan Selection
    │
    ▼
Membership Activation
    │
    ▼
Member Profile Created
```

### Payment Workflow
```text
Member Selection
    │
    ▼
Plan / Due Amount Verification
    │
    ▼
Payment Execution (Cash / UPI / Card)
    │
    ▼
Payment Recorded & Receipt Generated
    │
    ▼
Pending Balance Updated & Status Refreshed
```

### Overdue Payment Workflow
```text
Payment Due Date Elapsed
    │
    ▼
Outstanding Balance Identified
    │
    ▼
Admin Notification Triggered
    │
    ▼
Member History Review & Follow-up
    │
    ▼
Payment Received & Account Cleared
```

### Attendance Workflow
```text
Member Visit
    │
    ▼
Check-In Processing
    │
    ▼
Attendance Timestamp Recorded
    │
    ▼
Attendance History Updated
    │
    ▼
Analytics & Usage Insights
```

---

## 🖥️ Application Screens

- **Dashboard**: Centralized operational overview showcasing key statistics, pending dues, recent fee payments, and fee-due alerts.
- **Member Management**: Comprehensive registry allowing administrators to add, search, filter, edit, and view member profiles.
- **Member Details**: Dedicated page detailing individual member information, plan validity, payment history, and attendance records.
- **Trainer Management**: Management view for gym trainers, specialties, contact details, and operational status.
- **Fees & Dues**: Dual-tab view for reviewing paid transactions and managing overdue member lists with payment modal popups.
- **Reports & Analytics**: System reports suite providing visual revenue charts, custom date range filtering, and CSV/Excel exports.

---

## 📸 Application Screenshots

> *Note: Application screenshots demonstrate the user interface.*

- **Dashboard View**: `screenshots/dashboard.png`
- **Member Registry**: `screenshots/members.png`
- **Member Profile Details**: `screenshots/member-details.png`
- **Fees & Dues Management**: `screenshots/payments.png`
- **Attendance Tracking**: `screenshots/attendance.png`
- **System Reports & Revenue Analytics**: `screenshots/reports.png`

---

## 🛠️ Technology Stack

### Frontend
- **React 19**: Modern UI library with component-driven architecture
- **TypeScript**: Type-safe frontend implementation
- **Vite**: Ultra-fast build tool and development server
- **Tailwind CSS**: Utility-first CSS framework for modern responsive design
- **shadcn/ui & Radix UI**: Accessible UI component primitives
- **React Router DOM v7**: Client-side routing and navigation
- **Axios**: HTTP client for API communication
- **Lucide React**: Clean vector icon library
- **Framer Motion**: Smooth UI animations and motion transitions

### Backend
- **NestJS**: Scalable enterprise Node.js framework
- **TypeScript**: End-to-end type safety across server modules
- **REST APIs**: Modular architecture (Auth, Members, Trainers, Fees, Reports)
- **Node.js**: Asynchronous backend execution environment

### Database & Persistence
- **PostgreSQL**: Relational database engine
- **Supabase**: Cloud database hosting & backend infrastructure
- **TypeORM**: Object-Relational Mapping for database queries and migrations

### Authentication & Security
- **JWT (JSON Web Tokens)**: Stateless token-based user authentication
- **Bcrypt**: Password hashing and verification

### Additional Services
- **Nodemailer**: Automated transactional emails and notification alerts
- **Responsive UI**: Optimized for desktop, tablet, and mobile views

---

## 💻 Technical Highlights

Demonstrates core full-stack software engineering capabilities:
- **Full-Stack Application Architecture**: Decoupled React frontend and NestJS backend architecture.
- **Component-Driven Development**: Modular, reusable UI components built with shadcn/ui and Tailwind CSS.
- **RESTful API Design**: Structured API endpoints handling CRUD operations, parameters, and filtering.
- **Relational Data Modeling**: PostgreSQL database schema managed via TypeORM entities and relations.
- **Secure Authentication**: JWT-based session security with bcrypt password hashing.
- **Business Logic Implementation**: Fee calculations, partial payment tracking, and overdue status rules.
- **Dynamic Data Visualization**: Custom SVG bar charts for revenue trend analysis.
- **State & Context Management**: React Context API for authentication state and overdue alerts.
- **CSV Data Export**: Native client-side CSV generator for spreadsheet exports.
- **Soft Deletion Pattern**: Database entity soft deletes for record preservation.

---

## 💼 Business Benefits

- **Centralized Operations**: Unifies member management, financial tracking, attendance, and trainer oversight into one system.
- **Enhanced Financial Visibility**: Immediate clarity into monthly revenue, registration fees, and outstanding dues.
- **Reduced Administrative Overhead**: Automated fee calculations, status updates, and system alerts eliminate manual logbooks.
- **Streamlined Member Management**: Quick access to member payment records, attendance logs, and plan statuses.
- **Data-Driven Operational Insights**: Visual reports enable gym owners to make informed business decisions.
- **Efficient Payment Recovery**: Dedicated overdue alerts enable timely administrative follow-up with members.

---

## 🎥 Full Project Walkthrough

**[▶ Watch the Complete Gym Management System Demo](https://youtu.be/Am7xllK1dHU)**

The video demonstration covers end-to-end administrative workflows including member registration, payment collection, overdue tracking, trainer management, and analytics export.

---

## 📌 Project Summary

| Attribute | Details |
|---|---|
| **Project** | Gym Management System |
| **Type** | Full-Stack Business Management Platform |
| **Domain** | Gym & Fitness Operations Management |
| **Technology** | React · TypeScript · NestJS · PostgreSQL |
| **Developer** | Nandakumar |

> **Manage Members. Track Payments. Run Your Gym Smarter.**

---

*This repository is presented as a portfolio project demonstrating full-stack web development, business logic engineering, REST API integration, database management, and modern responsive web design.*
