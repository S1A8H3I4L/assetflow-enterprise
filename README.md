# AssetFlow — Enterprise Asset & Resource Management System

AssetFlow is a full-stack **Enterprise Asset & Resource Management System (EAM)** designed to help organizations efficiently register, manage, allocate, book, maintain, audit, and analyze their assets.

The system provides a centralized platform where administrators, asset managers, department heads, and employees can manage the complete asset lifecycle — from asset registration to allocation, maintenance tracking, auditing, and reporting.

Built with a modern **Neo-Brutalist design system**, AssetFlow combines a bold visual interface with a scalable relational architecture using REST APIs, JWT authentication, and PostgreSQL.

---

# 🚀 Features Overview

## 📊 Dashboard

A centralized overview of organizational asset activities.

Provides:

- Asset statistics
- Allocation overview
- Booking insights
- Maintenance tracking
- Quick access to important operations

The dashboard helps users understand the current state of organizational resources.

---

# 🏢 Organization Setup

Manages the organizational structure required for asset operations.

Includes:

- Department management
- Employee management
- Category management
- Role-based access control

The organization hierarchy connects departments, employees, and assets together for proper ownership and tracking.

---

# 💻 Asset Management

Complete asset lifecycle management.

Features:

- Asset registration
- Asset categorization
- Asset status tracking
- Asset information management
- Asset directory
- Asset availability monitoring

Each asset maintains important information such as ownership, category, location, condition, and lifecycle details.

---

# 🔄 Allocation & Transfer Management

Handles assigning assets to employees and managing asset movement.

Features:

- Asset allocation
- Active allocation tracking
- Transfer requests
- Transfer approval workflow
- Allocation history

Business rules prevent multiple active allocations for the same asset and maintain proper ownership tracking.

---

# 📅 Resource Booking

Provides a booking system for shared organizational resources.

Features:

- Resource availability checking
- Booking requests
- Booking history
- Conflict prevention
- Time-based resource scheduling

The system validates overlapping bookings to avoid double reservations.

---

# 🛠 Maintenance Management

Tracks asset maintenance activities throughout their lifecycle.

Features:

- Maintenance request creation
- Approval workflow
- Technician assignment
- Maintenance status tracking
- Resolution tracking

Workflow:

```text
PENDING
   ↓
APPROVED / REJECTED
   ↓
TECHNICIAN_ASSIGNED
   ↓
IN_PROGRESS
   ↓
RESOLVED
```



Assets automatically update their status during maintenance operations.

---

# 🔍 Asset Audit

Provides asset verification and auditing capabilities.

Features:

- Audit cycle management
- Asset verification
- Missing asset identification
- Damaged asset reporting
- Audit discrepancy reports

Audit operations ensure asset records remain accurate and reliable.

---

# 📈 Reports & Analytics

Provides insights into asset utilization and organizational performance.

Reports include:

- Utilization by department
- Maintenance frequency analysis
- Most used assets
- Idle assets
- Retirement tracking
- Booking activity analysis

Helps organizations make better decisions regarding asset usage and planning.

---

# 🔔 Notifications & Activity Logs

Tracks important system activities and user actions.

Features:

- User notifications
- Activity history
- System event tracking
- Audit trail management

Provides transparency and accountability across the platform.

---

# 🏗 System Architecture

```text
AssetFlow

├── Frontend
│   ├── React 18
│   ├── Vite
│   ├── Tailwind CSS
│   ├── React Router
│   └── Axios
│
└── Backend
    ├── Node.js
    ├── Express.js
    ├── JWT Authentication
    ├── Prisma ORM
    └── PostgreSQL Database
```

---

# 🛠 Tech Stack

## Frontend

- React 18
- Vite
- Tailwind CSS
- React Router
- Axios

## Backend

- Node.js
- Express.js
- JWT Authentication
- bcrypt Password Hashing

## Database

- PostgreSQL
- Prisma ORM

---

# 🔌 API Architecture

AssetFlow follows a RESTful API architecture to provide structured communication between the frontend and backend.

The backend exposes modular APIs for each major system component.

## API Modules

- Authentication API
  - User registration
  - User login
  - JWT token generation

- Department API
  - Department creation
  - Department management
  - Department hierarchy

- Employee API
  - Employee management
  - Role assignment
  - Employee tracking

- Category API
  - Asset category management

- Asset API
  - Asset registration
  - Asset updates
  - Asset status tracking
  - Asset directory

- Allocation API
  - Asset assignment
  - Allocation history
  - Transfer requests

- Booking API
  - Resource booking
  - Availability checking
  - Booking conflict validation

- Maintenance API
  - Maintenance requests
  - Approval workflow
  - Status tracking

- Audit API
  - Audit cycle management
  - Asset verification
  - Discrepancy reporting

- Reports API
  - Asset utilization reports
  - Maintenance analytics
  - Usage statistics

- Notification API
  - User notifications
  - Activity logs
  - System events


## API Security

All protected API endpoints use:

- JWT authentication
- Role-based authorization
- Middleware-based access control
- Secure request validation

---

# 🔐 Security & Access Control

AssetFlow implements role-based permissions to ensure secure operations.

Features:

- JWT-based authentication
- Protected routes
- Role-based authorization
- Secure password hashing
- Controlled access to management operations

Different roles have different responsibilities:

- Administrator
- Asset Manager
- Department Head
- Employee

---

# 📌 Business Logic Implemented

## Double Allocation Prevention

The system prevents assigning an already allocated asset to another employee.

If an asset is currently assigned, the system handles the transfer workflow instead.

---

## Booking Conflict Validation

The booking system checks overlapping time ranges and prevents duplicate reservations.

---

## Maintenance Lifecycle Management

Assets automatically move through different maintenance states and update availability accordingly.

---

## Audit Discrepancy Handling

Audit completion identifies missing or damaged assets and updates asset records accordingly.

---

# 🎨 Design System

AssetFlow follows a **Neo-Brutalist UI Design System**.

Design principles:

- High contrast interface
- Bold typography
- Thick borders
- Offset shadows
- Strong color blocks
- Responsive layouts

Color palette:

- Background : Bone White
- Primary : Violet
- Warning : Coral
- Success : Teal
- Text : Ink Black


Typography:

- Archivo Black — Main headings
- Space Grotesk — UI elements
- Inter — Body content
- JetBrains Mono — Technical information

---

# 📂 Project Structure

```text
assetflow/

├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── prisma/
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── pages/
    │   ├── components/
    │   ├── api/
    │   └── routes/
    └── vite.config.js
```


---

# ⚙️ Installation & Setup

## Clone Repository

```bash
git clone <repository-url>

cd assetflow
```

## Backend Setup

```bash
cd backend

npm install

npx prisma generate

npx prisma migrate dev

npm run dev
```

Backend runs on:

```
http://localhost:5000
```

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

# 🔗 Application Workflow

Authentication
        |
        ↓
Dashboard
        |
        ↓
Organization Setup
        |
        ↓
Asset Registration
        |
        ↓
Allocation & Transfer
        |
        ↓
Resource Booking
        |
        ↓
Maintenance Management
        |
        ↓
Asset Audit
        |
        ↓
Reports & Analytics
        |
        ↓
Notifications & Activity Logs

---

# 🚀 Future Enhancements

Possible improvements:

- Asset image/document upload
- Cloud storage integration
- Email notifications
- Automated maintenance reminders
- Advanced analytics dashboard
- Mobile application
- AI-based asset recommendations

---

# 👨‍💻 Project Information

Project Name: AssetFlow
Type: Enterprise Asset & Resource Management System
Architecture: Full Stack REST API Application
Frontend: React + Vite
Backend: Node.js + Express
Database: PostgreSQL + Prisma ORM

---

# 📄 License

This project is developed for educational and demonstration purposes.

---

# ⭐ Built with modern technologies to simplify enterprise asset management.
