# Advance Hospital Management System (MERN) — Comprehensive System Analysis & Documentation

---

## 1. Executive Summary

The **Advance Hospital Management System** is a full-stack web application designed to streamline healthcare facility workflows, patient lifecycle management, appointment scheduling, prescription tracking, and administrative oversight. Built on the **MERN** technology stack (MongoDB, Express.js, React 18, Node.js), the system separates concerns into three distinct role-based modules: **Patients**, **Doctors**, and **Hospital Administrators**.

---

## 2. System Architecture & Tech Stack

```mermaid
graph TD
    Client["Frontend: React 18 + Tailwind CSS + Lucide Icons"]
    Router["React Router v6 SPA Navigation"]
    API["Express.js 4.19 REST API (Port 5000)"]
    Auth["JWT Authentication & Bcrypt Hashing"]
    DB[("MongoDB 6.8 / Mongoose 8.6 ODM")]

    Client --> Router
    Router -->|HTTP Fetch + Bearer JWT| API
    API --> Auth
    API --> DB
```

### Technology Matrix

| Layer | Technologies / Libraries | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | React 18.3.1, Tailwind CSS 3.4.11, PostCSS, Lucide React 0.429 | Responsive, interactive single-page application |
| **Routing** | React Router DOM 6.26.2 | Client-side routing with role views |
| **Backend Framework** | Node.js, Express.js 4.19.2 | RESTful API server, routing, and controller logic |
| **Database & ODM** | MongoDB 6.8.0, Mongoose 8.6.2 | Document database and schema definitions |
| **Security & Auth** | JSON Web Tokens (`jsonwebtoken` 9.0.2), `bcrypt` 5.1.1 | Stateless session auth, salted password hashing |
| **CORS & Environment** | `cors` 2.8.5, `dotenv` 16.4.5 | Cross-Origin resource sharing & environment loading |

---

## 3. Directory & File Structure

```
Advance_Hospital_Management_System/
├── README.md                          # Repository overview & setup instructions
├── SYSTEM_DOCUMENTATION.md            # In-depth system specification and architecture
├── backend/                           # Node.js Express API Server
│   ├── package.json                   # Backend dependencies & metadata
│   ├── server.js                      # Main Express server entry point & DB connection
│   ├── createAdmin.js                 # Database seeding script for initial superadmin
│   ├── models/                        # Mongoose data schemas
│   │   ├── Admin.js                   # Admin entity model
│   │   ├── Appointment.js             # Appointment scheduling model
│   │   ├── Doctor.js                  # Doctor entity model
│   │   ├── Prescription.js            # Medication prescription model
│   │   └── User.js                    # Patient entity model
│   └── routes/                        # Express API route handlers
│       ├── admin.js                   # Admin operations & analytics endpoints
│       ├── doctor.js                  # Doctor dashboard, slot, & prescription routes
│       ├── login.js                   # Multi-role unified authentication route
│       ├── patient.js                 # Patient booking, care team, & records
│       └── signup.js                  # Patient self-registration endpoint
└── frontend/                          # React Client Application
    ├── package.json                   # Frontend dependencies & scripts
    ├── tailwind.config.js             # Tailwind CSS configurations
    ├── postcss.config.js              # PostCSS plugins setup
    ├── public/                        # Static assets & HTML template
    │   ├── index.html                 # HTML DOM mounting root
    │   ├── home-1.jpeg / home-2.jpeg  # Landing page banner visual assets
    │   └── manifest.json              # Web app manifest
    └── src/                           # React source code
        ├── index.js                   # React DOM root render
        ├── index.css                  # Global Tailwind directives & fonts
        ├── App.js                     # Root component & Route definitions
        ├── App.css                    # App level styling
        └── components/                # Core views and UI components
            ├── Home.js                # Public landing page
            ├── Login.js               # Multi-role authentication view
            ├── SignUp.js              # Patient registration view
            ├── Patient.js             # Patient portal dashboard
            ├── Doctors.js             # Doctor management & clinical dashboard
            └── Admins.js              # Hospital administration & analytics console
```

---

## 4. Data Models & Entity Relationship Diagram

```mermaid
erDiagram
    ADMIN {
        ObjectId _id PK
        string firstName
        string lastName
        string email UK
        string password
        string role
    }

    DOCTOR {
        ObjectId _id PK
        string firstName
        string lastName
        string email UK
        string password
        string specialty
        string licenseNumber UK
        string phoneNumber
        string role
    }

    USER_PATIENT {
        ObjectId _id PK
        string firstName
        string lastName
        string email UK
        string password
        string role
    }

    APPOINTMENT {
        ObjectId _id PK
        ObjectId patientId FK
        ObjectId doctorId FK
        Date date
        string time
        string reason
        string status
        Date createdAt
        Date updatedAt
    }

    PRESCRIPTION {
        ObjectId _id PK
        ObjectId patientId FK
        ObjectId doctorId FK
        string medication
        string dosage
        string frequency
        Date createdAt
        Date updatedAt
    }

    USER_PATIENT ||--o{ APPOINTMENT : "books"
    DOCTOR ||--o{ APPOINTMENT : "conducts"
    USER_PATIENT ||--o{ PRESCRIPTION : "receives"
    DOCTOR ||--o{ PRESCRIPTION : "prescribes"
```

### Schema Detailed Specifications

1. **User (Patient Model)** (`models/User.js`):
   - `firstName`: String, required.
   - `lastName`: String, required.
   - `email`: String, required, unique index.
   - `password`: String (hashed using bcrypt with cost factor 10).
   - `role`: String, default `"patient"`.
   - *Pre-save Hook*: Automatically hashes `password` if modified.

2. **Doctor Model** (`models/Doctor.js`):
   - `firstName`: String, required.
   - `lastName`: String, required.
   - `email`: String, required, unique index.
   - `password`: String (hashed via bcrypt pre-save).
   - `specialty`: String, required (Cardiology, Neurology, Pediatrics, Oncology, Orthopedics, etc.).
   - `licenseNumber`: String, required, unique index.
   - `phoneNumber`: String, required.
   - `role`: String, default `"doctor"`.

3. **Admin Model** (`models/Admin.js`):
   - `firstName`: String, required.
   - `lastName`: String, required.
   - `email`: String, required, unique index.
   - `password`: String (hashed via bcrypt pre-save).
   - `role`: String, default `"admin"`.

4. **Appointment Model** (`models/Appointment.js`):
   - `patientId`: ObjectId, ref: `'User'`, required.
   - `doctorId`: ObjectId, ref: `'Doctor'`, required.
   - `date`: Date, required.
   - `time`: String, required (e.g., `"10:00 AM"`).
   - `reason`: String, required.
   - `status`: String, enum: `['scheduled', 'completed', 'cancelled']`, default `"scheduled"`.
   - Timestamps: `createdAt`, `updatedAt`.

5. **Prescription Model** (`models/Prescription.js`):
   - `patientId`: ObjectId, ref: `'User'`, required.
   - `doctorId`: ObjectId, ref: `'Doctor'`, required.
   - `medication`: String, required.
   - `dosage`: String, required.
   - `frequency`: String, required.
   - Timestamps: `createdAt`, `updatedAt`.

---

## 5. API Specification & Endpoint Documentation

All protected endpoints require the HTTP header:
`Authorization: Bearer <JWT_TOKEN>`

### 5.1. Authentication Routes

| Route | Method | Access | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/signup` | `POST` | Public | `{ firstName, lastName, email, password, role }` | Registers a new patient account. Validates duplicate emails. |
| `/api/login` | `POST` | Public | `{ email, password, role }` | Verifies user credentials across Doctor, Admin, or Patient tables. Issues 24h JWT token. |

### 5.2. Admin Endpoints (`/api/admin`)

| Route | Method | Access | Request / Params | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/admin/add-doctor` | `POST` | Admin Only | `{ firstName, lastName, email, specialty, licenseNumber, phoneNumber, password }` | Creates a new Doctor account. |
| `/api/admin/add-admin` | `POST` | Admin Only | `{ firstName, lastName, email, password }` | Provisions a secondary Admin account. |
| `/api/admin/profile` | `GET` | Admin | *None* | Retrieves authenticated admin details (excluding password). |
| `/api/admin/profile` | `PUT` | Admin | `{ firstName, lastName, email }` | Updates admin profile information. |
| `/api/admin/total-doctors` | `GET` | Admin | *None* | Returns `{ totalDoctors: count }`. |
| `/api/admin/total-patients` | `GET` | Admin | *None* | Returns `{ totalPatients: count }`. |
| `/api/admin/doctor-overview` | `GET` | Admin | *None* | Aggregates all doctors with count of unique patients consulted. |
| `/api/admin/patient-overview` | `GET` | Admin | *None* | Aggregates all patients with total appointment history count. |

### 5.3. Doctor Endpoints (`/api/doctor`)

| Route | Method | Access | Request / Params | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/doctor/profile` | `GET` | Doctor | *None* | Fetches doctor profile. |
| `/api/doctor/profile` | `PUT` | Doctor | `{ firstName, lastName, email, specialty, licenseNumber, phoneNumber }` | Updates doctor credentials and contact details. |
| `/api/doctor/all` | `GET` | Public/Auth | *None* | Returns basic doctor list (name & specialty). |
| `/api/doctor/patients-with-appointments` | `GET` | Doctor | *None* | Returns patients having appointments with the doctor, including last visit & next appointment dates. |
| `/api/doctor/available-slots` | `GET` | Doctor | Query: `?patientId=...&date=...` | Computes available time slots by subtracting booked slots from preset daily slots. |
| `/api/doctor/schedule-appointment` | `POST` | Doctor | `{ patientId, date, time, reason }` | Creates appointment on behalf of doctor. |
| `/api/doctor/prescribe-medication` | `POST` | Doctor | `{ patientId, medication, dosage, frequency }` | Records new prescription for a patient. |
| `/api/doctor/prescriptions` | `GET` | Doctor | *None* | Fetches all prescriptions authored by this doctor. |
| `/api/doctor/prescriptions/:id` | `PUT` | Doctor | Params: `id`, Body: `{ medication, dosage, frequency }` | Updates an existing prescription. |
| `/api/doctor/prescriptions/:id` | `DELETE` | Doctor | Params: `id` | Deletes a prescription record. |
| `/api/doctor/prescriptions/:patientId` | `GET` | Doctor | Params: `patientId` | Returns all prescriptions for a specific patient under this doctor. |
| `/api/doctor/appointments` | `GET` | Doctor | *None* | Retrieves doctor's appointments scheduled for today. |

### 5.4. Patient Endpoints (`/api/patient`)

| Route | Method | Access | Request / Params | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/patient/profile` | `GET` | Patient | *None* | Returns authenticated patient profile. |
| `/api/patient/profile` | `PUT` | Patient | `{ firstName, lastName, email }` | Updates patient account info. |
| `/api/patient/book-appointment` | `POST` | Patient | `{ doctorId, date, time, reason }` | Books a consultation slot. |
| `/api/patient/available-slots` | `GET` | Patient | Query: `?doctorId=...&date=...` | Returns list of open time slots for selected doctor and date. |
| `/api/patient/appointments` | `GET` | Patient | *None* | Retrieves patient's appointments scheduled for the current day. |
| `/api/patient/care-team` | `GET` | Patient | *None* | Lists unique doctors that the patient has booked appointments with. |
| `/api/patient/prescriptions` | `GET` | Patient | *None* | Fetches all prescriptions issued to the patient with populated doctor info. |

---

## 6. Frontend Architecture & User Experience Flow

```mermaid
flowchart TD
    Landing["Landing Page (/)"]
    AuthModal["Login (/login) & SignUp (/signup)"]
    PatientDash["Patient Portal (/patient)"]
    DoctorDash["Doctor Portal (/doctor)"]
    AdminDash["Admin Console (/admin)"]

    Landing -->|Click Login / Sign Up| AuthModal
    AuthModal -->|Role = Patient| PatientDash
    AuthModal -->|Role = Doctor| DoctorDash
    AuthModal -->|Role = Admin| AdminDash

    subgraph PatientDash_Features [Patient Portal]
        P_Dash["Today's Appointments & Prescriptions"]
        P_Prof["Profile View & Edit"]
        P_Book["Slot Selection & Appointment Booking"]
    end
    PatientDash --> PatientDash_Features

    subgraph DoctorDash_Features [Doctor Portal]
        D_Dash["Daily Schedule & Active Patients"]
        D_Prof["Doctor Profile & Credentials"]
        D_Mgmt["Patient Care, Slots & Prescription CRUD"]
    end
    DoctorDash --> DoctorDash_Features

    subgraph AdminDash_Features [Admin Console]
        A_Dash["Bed Occupancy, Doctor & Patient Counts"]
        A_Prof["Admin Profile"]
        A_AddDoc["Add New Doctor"]
        A_AddAdmin["Provision New Admin"]
    end
    AdminDash --> AdminDash_Features
```

### Component Breakdown

1. **`Home.js` (Public Landing Page)**:
   - Header with quick navigation.
   - Value propositions, feature cards, operational metrics, and responsive CTA banners.
2. **`Login.js` & `SignUp.js`**:
   - Interactive role selector tab (Admin / Patient / Doctor).
   - Form state handling, password visibility toggles (`Eye`/`EyeOff` icons), and token storage in `localStorage`.
3. **`Patient.js`**:
   - Three navigation modes: `Dashboard`, `Profile`, `Appointment Booking`.
   - Real-time time slot querying upon doctor/date selection.
   - Care team aggregation and prescription card view with accordion disclosure.
4. **`Doctors.js`**:
   - Multi-mode interface: `Dashboard`, `Profile`, `Patient Management`.
   - Action switcher for scheduling appointments vs. issuing/editing/deleting prescriptions.
   - Chronological sorting of upcoming consultations.
5. **`Admins.js`**:
   - High-level KPIs: Total Doctors, Total Admitted Patients, Bed Occupancy Rate calculations.
   - Forms to provision verified doctors and additional administrators.
   - Doctor and patient overview accordions.

---

## 7. Security Audit & Code Vulnerabilities Identified

During the comprehensive analysis of backend and frontend code, the following security and logic findings were documented:

### ⚠️ Critical & High Severity Issues

1. **Hardcoded JWT Secret**:
   - In `routes/login.js`, `routes/admin.js`, `routes/doctor.js`, and `routes/patient.js`, the secret `'your_jwt_secret'` is hardcoded as a fallback/literal instead of loading strictly from `process.env.JWT_SECRET`.
2. **Hardcoded Database String Placeholder**:
   - `server.js` and `createAdmin.js` contain `mongoose.connect('<your_MongoDB_connection_string>')` rather than loading `process.env.MONGODB_URI`.
3. **Unchecked Endpoint Hanging (Silent Error Catch Blocks)**:
   - In `routes/doctor.js` (`POST /prescribe-medication` and `DELETE /prescriptions/:id`), the `catch` blocks have commented-out error handlers. If an exception occurs, the server never sends a response, causing the client request to hang until timeout.
4. **Client-Side Plaintext Storage of Tokens**:
   - Auth tokens and user emails are stored in `localStorage` without HttpOnly cookies or token refresh cycles.
5. **Missing Frontend Route Guards**:
   - React router paths (`/patient`, `/doctor`, `/admin`) can be accessed directly without verifying token presence or matching role in route wrapper before rendering the page shell.
6. **Appointment Date Matching Edge Cases**:
   - Date slot availability checks perform exact string matching (`find({ doctorId, date })`) against `date: { type: Date }`, which causes timezone offset mismatch bugs when comparing ISO date strings vs. JavaScript Date objects.

---

## 8. Deployment & Running Guide

### Prerequisites
- Node.js >= 18.x
- MongoDB Server (Local `mongodb://localhost:27017` or MongoDB Atlas URI)

### Setup Steps

1. **Configure Environment Variables**:
   In `backend/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/hospital_management
   JWT_SECRET=your_super_secure_jwt_secret_key_12345
   ```

2. **Backend Installation & Initialization**:
   ```bash
   cd backend
   npm install
   node createAdmin.js   # Seeds the initial superadmin
   node server.js        # Starts the API server on http://localhost:5000
   ```

3. **Frontend Installation & Launch**:
   ```bash
   cd frontend
   npm install
   npm start             # Starts React dev server on http://localhost:3000
   ```

---

## 9. Future Roadmap & Recommendations

- [ ] **Unified User Auth Schema**: Consolidate `User`, `Doctor`, and `Admin` schemas into a single Auth identity collection with role discriminators to prevent email collisions across roles.
- [ ] **HttpOnly Cookie Authentication**: Replace `localStorage` JWT storage with secure HttpOnly cookies and refresh tokens.
- [ ] **Protected Route Component**: Wrap frontend routes in `<ProtectedRoute allowedRoles={['admin']} />`.
- [ ] **Centralized Axios / API Client**: Replace distributed `fetch('http://localhost:5000/...')` calls with an Axios instance with base URL environment config and request/response interceptors for 401 token expiry.
- [ ] **Full Calendar Integration**: Add interactive calendar views (e.g., FullCalendar / React Big Calendar) for doctor appointment schedules.
- [ ] **Pagination & Search Filtering**: Implement server-side pagination and search filters for doctor/patient directories and appointment history.
