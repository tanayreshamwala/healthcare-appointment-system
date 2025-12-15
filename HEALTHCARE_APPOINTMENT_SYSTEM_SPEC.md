# Healthcare Appointment Booking System – Full Stack Specification

## 1. Domain & Objective

Design and implement a production-grade Healthcare Appointment Booking System that allows:

- Admins (clinic/hospital staff) to manage doctors and appointment slots
- Patients to browse doctors, view available slots, and book appointments
- Strong prevention of overbooking under high concurrency
- Clear and reliable booking state management

This system must realistically model real-world healthcare appointment booking workflows and be fully deployable.

---

## 2. Technology Stack (Strict)

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- REST APIs
- JavaScript (no TypeScript)

### Frontend
- React.js (Vite)
- JavaScript (no TypeScript)
- Chakra UI
- React Router DOM
- React Context API

---

## 3. Backend Requirements

### 3.1 Data Models (MongoDB)

Design schemas with proper indexes:

#### Doctor
- name
- specialization (optional)
- createdAt

#### AppointmentSlot
- doctorId (reference)
- startTime
- endTime
- capacity
- bookedCount
- isActive

#### Booking
- doctorId
- slotId
- userIdentifier (mock user info)
- status: PENDING | CONFIRMED | FAILED
- createdAt
- expiresAt

Indexes must support:
- Fast slot lookups
- Concurrency-safe booking
- Expiry cleanup

---

### 3.2 Booking Status Lifecycle

All bookings must follow:
- PENDING → CONFIRMED
- PENDING → FAILED

---

### 3.3 Concurrency Handling (Critical)

The system must guarantee:
- No overbooking under concurrent booking attempts
- Atomic booking operations

Use MongoDB transactions and atomic updates:
- session.startTransaction()
- Conditional updates using capacity checks
- Rollback on failure

Concurrency logic must be clearly documented in code comments.

---

### 3.4 Booking Expiry (Bonus – Mandatory)

- Any booking in PENDING state for more than 2 minutes must automatically be marked as FAILED
- Slot capacity must be released after expiry
- Implement using background jobs, cron, or worker logic

---

### 3.5 Backend APIs

#### Admin APIs
- POST /admin/doctors
- POST /admin/slots
- GET /admin/doctors
- GET /admin/slots

#### User APIs
- GET /doctors
- GET /slots?doctorId=
- POST /bookings
- GET /bookings/:id

Include:
- Validation
- Proper HTTP status codes
- Consistent error responses

---

## 4. Frontend Requirements

### 4.1 Routing
- /admin → Admin dashboard
- / → Patient landing page
- /booking/:slotId → Booking page

---

### 4.2 Admin Features
- Create doctors
- Create appointment slots
- View doctors and slots
- Form validation
- API error handling

---

### 4.3 Patient Features
- View doctors
- View slots per doctor
- Select and book appointment slots
- View booking status (PENDING, CONFIRMED, FAILED)

---

### 4.4 Slot Selection UI
- Highlight selected slot visually
- DOM interaction for slot selection
- Cleanup on route change

---

### 4.5 State Management
Use React Context API for:
- Mock authentication
- Doctors and slots
- Booking state

Avoid prop drilling.

---

### 4.6 API Efficiency
- Avoid unnecessary re-fetching
- Cache shared data in context
- Use memoization where appropriate

---

### 4.7 Error Handling & UX
- Loading states
- Empty states
- User-friendly error messages

---

### 4.8 Responsive Design
- Mobile, tablet, and desktop support
- Chakra UI responsive props
- Modern, clean UI

---

### 4.9 Optional Enhancements
- Polling or mock WebSocket for slot availability
- Slot selection animations

---

## 5. Project Structure

### Backend
- Routes
- Controllers
- Services
- Models
- Centralized error handling
- Environment-based configuration

### Frontend
- Components
- Contexts
- Pages
- API service layer
- Reusable UI components

---

## 6. Documentation

Each project must include a README.md with:
- Setup instructions
- Environment variables
- Assumptions
- Known limitations
- API documentation (Postman or Swagger)

---

## 7. Deployment Readiness

- Environment-variable driven
- Backend deployable to Render / Railway / AWS
- Frontend deployable to Vercel / Netlify
- Configurable API base URLs

---

## 8. Engineering Expectations

- Clean, maintainable code
- Clear naming conventions
- Thoughtful comments (especially concurrency logic)
- Scalable and modular architecture
- No shortcuts or hardcoding

---

## 9. Final Deliverables

- Fully functional backend
- Fully functional frontend
- Concurrency-safe booking logic
- Booking expiry implementation
- Responsive UI
- Production-quality code
