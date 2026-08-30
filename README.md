# MedFlowX — Advanced Hospital Management System

<div align="center">

![MedFlowX Banner](https://img.shields.io/badge/MedFlowX-v2.0_Enterprise-0ea5e9?style=for-the-badge&logo=medscape&logoColor=white)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

<p align="center">
  <strong>An enterprise-grade, secure, and modern healthcare operating platform for patients, doctors, and hospital administrators.</strong>
</p>

</div>

---

## 📖 Table of Contents
- [Executive Overview](#-executive-overview)
- [System Architecture](#-system-architecture)
- [Key Features by Role](#-key-features-by-role)
- [Security & Engineering Improvements](#-security--engineering-improvements)
- [Project Directory Structure](#-project-directory-structure)
- [API Reference Documentation](#-api-reference-documentation)
- [Installation & Quick Start](#-installation--quick-start)
- [Demo Credentials](#-demo-credentials)
- [Docker Deployment](#-docker-deployment)
- [Screenshots & UI Showcase](#-screenshots--ui-showcase)
- [Contributing & License](#-contributing--license)

---

## 🏥 Executive Overview

**MedFlowX** is a full-stack clinical operations and hospital management platform designed to eliminate scheduling friction, secure electronic health records, streamline doctor consultation queues, and deliver live facility capacity metrics.

Built on the **MERN Stack** (MongoDB, Express.js, React 18, Node.js), MedFlowX provides specialized workspaces for three primary user personas:
1. **Patients:** Interactive calendar scheduling, care team tracking, appointment cancellation, and digital prescription access.
2. **Doctors:** Daily clinical queue, consultation progression (`scheduled` ➔ `in-progress` ➔ `completed`), clinical notes, and electronic prescription authoring.
3. **Hospital Administrators:** Executive KPI analytics, bed occupancy rates, medical staff onboarding, sub-admin provisioning, and hospital-wide consultation audits.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Client ["Client Layer (React 18 SPA)"]
        Router["React Router v6"]
        AuthCtx["AuthContext (JWT + Session State)"]
        ToastCtx["ToastContext (Animated Alerts)"]
        APIClient["Centralized API Client (Axios / Interceptors)"]
        ProtRoute["ProtectedRoute Guard (RBAC)"]
        
        Views["Portals: Patient, Doctor, Admin, Home, Auth"]
        SharedUI["Shared UI: Modals, Badges, StatCards, Calendar"]

        Router --> ProtRoute
        ProtRoute --> Views
        Views --> AuthCtx
        Views --> APIClient
        Views --> SharedUI
    end

    subgraph Server ["Server Layer (Express.js API :5000)"]
        Env["Config & Environment (.env)"]
        AuthMid["JWT Auth & Role Authorization Middleware"]
        ErrMid["Centralized Error Handler"]
        Routes["API Routes (/login, /signup, /doctor, /patient, /admin, /analytics)"]
        DB["MongoDB Connection Manager (Mongoose 8.6)"]

        Routes --> AuthMid
        Routes --> ErrMid
        Routes --> DB
    end

    subgraph Database ["Data Layer (MongoDB)"]
        U[("User (Patients)")]
        D[("Doctor (Specialists)")]
        A[("Admin (Executives)")]
        AP[("Appointment (Indexed)")]
        P[("Prescription")]
    end

    APIClient -->|Bearer JWT + HTTPS/JSON| Routes
    DB --> Database
```

---

## ✨ Key Features by Role

### 🧑‍⚕️ 1. Patient Experience
- **Smart Appointment Booking:** Dynamic time-slot selector with instant slot decrement to prevent collision.
- **Interactive Schedule Calendar:** Visual monthly calendar showing all booked consultations with status pills.
- **Care Team Directory:** Automatic compilation of specialists consulted with contact info and quick follow-up booking.
- **Digital Prescriptions:** Medication names, dosages, frequencies, doctor instructions, and print-ready records.
- **Consultation History:** Filter and search previous visits with status badges (`scheduled`, `completed`, `cancelled`).

### 🩺 2. Doctor Clinical Suite
- **Daily Consultation Queue:** Chronological queue with status advancement (`scheduled` ➔ `in-progress` ➔ `completed`).
- **Consultation Notes:** Record diagnostic summaries and treatment plans saved directly to patient records.
- **E-Prescription Authoring:** Create, update, and manage digital prescriptions with dosage regimens.
- **Assigned Patient Roster:** Searchable list of all patients consulted with past visit history.
- **Doctor Schedule Calendar:** Month-view calendar tracking daily workloads.

### 🏛️ 3. Hospital Administration Console
- **Executive Analytics Dashboard:** Live KPI cards for Bed Occupancy %, Total Staff, Admitted Patients, and Consultation counts.
- **Specialty Distribution Breakdown:** Visual analytics illustrating doctor allocation across departments (Cardiology, Neurology, Pediatrics, Oncology, Orthopedics, etc.).
- **Medical Staff Onboarding:** Form to provision certified doctors with specialty and license numbers.
- **Sub-Admin Provisioning:** Create secondary administrator accounts with strict privilege controls.
- **Hospital-Wide Audit Log:** Global search and status inspection of all patient consultations.

---

## 🔒 Security & Engineering Improvements

| Aspect | Before | MedFlowX (v2.0) |
| :--- | :--- | :--- |
| **JWT Secrets** | Hardcoded `'your_jwt_secret'` in 4 files | Environment variable `process.env.JWT_SECRET` with secure defaults |
| **DB Connection** | Hardcoded placeholder string in code | Environment variable `process.env.MONGODB_URI` with auto-reconnect |
| **Route Protection** | Open URLs (`/admin`, `/doctor`, `/patient`) | `<ProtectedRoute allowedRoles={['admin']}>` guards with redirect memory |
| **API Architecture** | Scattered `http://localhost:5000` fetch calls | Centralized API client (`src/services/api.js`) with request/response interceptors |
| **Error Handling** | Commented-out catch blocks (hung requests) | Global JSON error handler + Toast notification feedback |
| **Date Querying** | Exact string matching (timezone bugs) | Start/End-of-day normalized UTC boundary queries |
| **Double Booking** | No collision guard | Compound MongoDB indexes on `(doctorId, date, time)` |
| **Design System** | Monolithic duplicate components | Modular `Navbar`, `Modal`, `StatCard`, `Badge`, `SkeletonLoader`, `EmptyState` |

---

## 📂 Project Directory Structure

```
MedFlowX/
├── README.md                      # Comprehensive project documentation
├── SYSTEM_DOCUMENTATION.md        # Technical architecture specification
├── docker-compose.yml             # Multi-container orchestration
├── .gitignore                     # Git ignore rules
│
├── backend/                       # Express.js REST API Server
│   ├── .env.example / .env        # Environment variables
│   ├── Dockerfile                 # Node Alpine container
│   ├── server.js                  # Express application entrypoint
│   ├── createAdmin.js             # Superadmin database seeder
│   ├── config/
│   │   └── db.js                  # Mongoose connection manager
│   ├── middleware/
│   │   ├── auth.js                # Centralized JWT & role authorization
│   │   └── errorHandler.js        # Standardized error response handler
│   ├── models/
│   │   ├── Admin.js               # Admin Mongoose model
│   │   ├── Doctor.js              # Doctor model with license index
│   │   ├── User.js                # Patient user model
│   │   ├── Appointment.js         # Appointment model with compound indexes
│   │   └── Prescription.js        # E-prescription model
│   └── routes/
│       ├── login.js               # Multi-role authentication endpoint
│       ├── signup.js              # Patient registration endpoint
│       ├── admin.js               # Admin analytics & staff management
│       ├── doctor.js              # Doctor clinical queue & prescription CRUD
│       ├── patient.js             # Patient booking & care team routes
│       └── analytics.js           # Public health & system metrics
│
└── frontend/                      # React 18 SPA Client
    ├── .env.example / .env        # Frontend API URL configuration
    ├── Dockerfile                 # Multi-stage Nginx production build
    ├── nginx.conf                 # Nginx SPA rewrite configuration
    ├── tailwind.config.js         # Tailwind styling setup
    ├── src/
    │   ├── App.js                 # Router setup & ProtectedRoute guards
    │   ├── index.js               # React DOM root
    │   ├── index.css              # Design system & glassmorphism utilities
    │   ├── context/
    │   │   ├── AuthContext.js     # Global session & role manager
    │   │   └── ToastContext.js    # Animated toast notification manager
    │   ├── services/
    │   │   └── api.js             # Centralized Axios/fetch API service
    │   └── components/
    │       ├── Home.js            # Landing page
    │       ├── Login.js           # Multi-role login with demo fast-fill
    │       ├── SignUp.js          # Patient registration with strength meter
    │       ├── Patient.js         # Patient portal (Booking, Calendar, Rx)
    │       ├── Doctors.js         # Doctor portal (Queue, Notes, Rx)
    │       ├── Admins.js          # Admin console (KPIs, Staff Onboarding)
    │       ├── calendar/
    │       │   └── AppointmentCalendar.js # Interactive month calendar
    │       └── common/
    │           ├── Navbar.js      # App header with role branding
    │           ├── ProtectedRoute.js # Route guard component
    │           ├── StatCard.js    # Metric card
    │           ├── Badge.js       # Status pills
    │           ├── Modal.js       # Accessible modal dialog
    │           ├── SkeletonLoader.js # Pulse loading states
    │           ├── EmptyState.js  # Illustrated empty states
    │           └── NotFound.js    # 404 page
```

---

## 📡 API Reference Documentation

All protected endpoints require the HTTP header:
`Authorization: Bearer <JWT_TOKEN>`

### Authentication Routes
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/signup` | Register a new patient account |
| `POST` | `/api/login` | Authenticate across Doctor, Admin, or Patient roles |

### Admin Endpoints (`/api/admin`) — Protected (`admin`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/analytics-summary` | Live hospital KPIs, occupancy rate, & specialty distribution |
| `POST` | `/api/admin/add-doctor` | Onboard a new certified doctor |
| `POST` | `/api/admin/add-admin` | Provision a secondary administrator |
| `GET` | `/api/admin/doctor-overview` | Full list of doctors with unique patient counts |
| `GET` | `/api/admin/patient-overview` | Full list of registered patients with appointment history |
| `GET` | `/api/admin/all-appointments` | Hospital-wide audit log of all consultations |
| `DELETE` | `/api/admin/doctors/:id` | Remove a doctor from medical staff |
| `GET` | `/api/admin/profile` | Retrieve admin profile |
| `PUT` | `/api/admin/profile` | Update admin profile details |

### Doctor Endpoints (`/api/doctor`) — Protected (`doctor`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/doctor/all` | Public directory of all available doctors |
| `GET` | `/api/doctor/appointments?view=all` | Fetch scheduled consultations |
| `PUT` | `/api/doctor/appointments/:id/status` | Update status (`in-progress`/`completed`) with notes |
| `GET` | `/api/doctor/available-slots?date=...` | Calculate open time slots for date |
| `GET` | `/api/doctor/patients-with-appointments` | Get roster of assigned patients |
| `POST` | `/api/doctor/prescribe-medication` | Author an electronic prescription |
| `GET` | `/api/doctor/prescriptions` | Retrieve all authored prescriptions |
| `PUT` | `/api/doctor/prescriptions/:id` | Update prescription details |
| `DELETE` | `/api/doctor/prescriptions/:id` | Delete prescription |
| `GET` | `/api/doctor/profile` | Retrieve doctor profile |
| `PUT` | `/api/doctor/profile` | Update doctor credentials |

### Patient Endpoints (`/api/patient`) — Protected (`patient`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/patient/available-slots?doctorId=...&date=...` | Query open slots for doctor on date |
| `POST` | `/api/patient/book-appointment` | Book a consultation slot |
| `PUT` | `/api/patient/appointments/:id/cancel` | Cancel a scheduled consultation |
| `GET` | `/api/patient/appointments?view=all` | Fetch all patient visits |
| `GET` | `/api/patient/care-team` | Get list of distinct doctors consulted |
| `GET` | `/api/patient/prescriptions` | Get patient prescriptions with doctor metadata |
| `GET` | `/api/patient/profile` | Retrieve patient profile |
| `PUT` | `/api/patient/profile` | Update patient profile |

---

## 🚀 Installation & Quick Start

### Prerequisites
- **Node.js**: v18.0 or higher
- **MongoDB**: Local instance running on port `27017` or MongoDB Atlas URI

### 1. Clone & Configure Environment
```bash
git clone <repo_url>
cd Advance_Hospital_Management_System
```

Configure backend `.env`:
```bash
cp backend/.env.example backend/.env
```

Configure frontend `.env`:
```bash
cp frontend/.env.example frontend/.env
```

### 2. Backend Setup
```bash
cd backend
npm install

# Seed the initial Superadmin user
node createAdmin.js

# Start API Server on http://localhost:5000
node server.js
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install

# Start React Dev Server on http://localhost:3000
npm start
```

---

## 🔑 Demo Credentials

For quick evaluation, click the **"Quick Demo Fill"** button on the Login page or use:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@medflowx.com` | `Admin@12345` |
| **Doctor** | `doctor.smith@medflowx.com` | `Doctor@123` |
| **Patient** | `patient.jane@medflowx.com` | `Patient@123` |

*(To seed the admin account, run `node backend/createAdmin.js`)*

---

## 🐳 Docker Deployment

Start the full stack (MongoDB, Express API, and Nginx React Frontend) in one command:

```bash
docker compose up --build
```

- **Frontend Application**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000`
- **MongoDB Database**: `mongodb://localhost:27017`

---

## 🖼️ Screenshots & UI Showcase

<div align="center">

| Public Landing Experience | Patient Interactive Booking |
| :---: | :---: |
| *Hero banner with live KPI counters & role portals* | *Conflict-free doctor time slot selector & calendar* |

| Doctor Clinical Queue | Executive Analytics Console |
| :---: | :---: |
| *Daily consultation progression & e-prescriptions* | *Bed occupancy, staff breakdown & audit logs* |

</div>

---

## 📄 Copyright & Attribution

**Copyright © 2026 Saqib Ahmad Bhat. All rights reserved with respect to original work contributed to this project.**

MedFlowX is a substantially modified and independently maintained hospital management platform developed and maintained by **Saqib Ahmad Bhat**.

This repository contains original contributions including software architecture, new clinical functionality, security improvements, authentication/authorization enhancements, database indexes, UI/UX design system, documentation, testing, and Docker deployment configuration.

### Third-Party Attribution
The project from which the initial application structure was derived is:
- **Project:** Hospital Management System MERN
- **Original Author:** MKPTechnicals
- **Original Repository:** [https://github.com/MKPTechnicals/Hospital-Management-System-MERN](https://github.com/MKPTechnicals/Hospital-Management-System-MERN)

The original authors and copyright holders retain their rights in their original contributions. Third-party components and dependencies remain subject to their respective licenses and copyright notices.

### Project Maintainer
- **Author:** Saqib Ahmad Bhat
- **GitHub:** [https://github.com/SaqibAhmadBhat](https://github.com/SaqibAhmadBhat)
- **LinkedIn:** [https://linkedin.com/in/saqibahmadbhat](https://linkedin.com/in/saqibahmadbhat)
- **ORCID:** [https://orcid.org/0009-0003-9248-6174](https://orcid.org/0009-0003-9248-6174)
- **Portfolio:** [https://saqibahmadbhat.github.io/Portfolio/](https://saqibahmadbhat.github.io/Portfolio/)
