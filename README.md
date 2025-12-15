# Healthcare Appointment Booking System

A full-stack healthcare appointment booking system built with Node.js, Express.js, MongoDB, React, and Chakra UI. The system provides a production-grade solution for managing doctor appointments with concurrency-safe booking logic and automatic expiry handling.

## Features

- **Admin Dashboard**: Create and manage doctors and appointment slots (protected with authentication)
- **Patient Portal**: Browse doctors, view available slots, and book appointments
- **Mock Authentication System**: Login page with route protection for admin access
- **Concurrency-Safe Booking**: Prevents overbooking using atomic MongoDB operations
- **Automatic Expiry**: PENDING bookings expire after 2 minutes and are automatically marked as FAILED
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop devices
- **Real-time Status Updates**: Booking status updates automatically via polling

## Technology Stack

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JavaScript (ES6+)

### Frontend

- React (Vite)
- Chakra UI
- React Router DOM
- React Context API
- Axios
- JavaScript (ES6+)

## Project Structure

```
healthcare-appointment-system/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection configuration
│   ├── controllers/
│   │   ├── bookingController.js # Booking request handlers
│   │   ├── doctorController.js  # Doctor request handlers
│   │   └── slotController.js    # Slot request handlers
│   ├── middleware/
│   │   ├── errorHandler.js      # Centralized error handling
│   │   └── validation.js        # Request validation middleware
│   ├── models/
│   │   ├── AppointmentSlot.js   # Appointment slot schema
│   │   ├── Booking.js           # Booking schema
│   │   └── Doctor.js            # Doctor schema
│   ├── routes/
│   │   ├── adminRoutes.js       # Admin API routes
│   │   └── userRoutes.js        # User API routes
│   ├── services/
│   │   ├── bookingService.js    # Booking business logic with concurrency handling
│   │   └── expiryWorker.js      # Background worker for booking expiry
│   ├── server.js                # Express server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DoctorCard.jsx     # Doctor card component
│   │   │   ├── Layout.jsx         # Main layout component
│   │   │   ├── ProtectedRoute.jsx # Route protection component
│   │   │   └── SlotCard.jsx       # Slot card component
│   │   ├── contexts/
│   │   │   ├── AuthContext.jsx    # Authentication context (mock auth)
│   │   │   └── DataContext.jsx    # Data management context
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx # Admin dashboard page (protected)
│   │   │   ├── BookingPage.jsx    # Booking confirmation page
│   │   │   ├── LoginPage.jsx      # Login page for admin access
│   │   │   └── PatientLanding.jsx # Patient landing page
│   │   ├── services/
│   │   │   └── api.js             # API service layer
│   │   ├── App.jsx                # Main app component with routing
│   │   └── main.jsx               # React entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher) - local installation or MongoDB Atlas account
- npm or yarn

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory with the following content:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/healthcare-appointments
   NODE_ENV=development
   ```

   For MongoDB Atlas, use:

   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/healthcare-appointments
   ```

4. Make sure MongoDB is running (if using local MongoDB):

   ```bash
   # On Windows (if installed as a service)
   net start MongoDB

   # On macOS/Linux
   mongod
   ```

5. Start the backend server:

   ```bash
   npm start
   ```

   For development with auto-reload:

   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the frontend directory with the following content:

   ```env
   VITE_API_URL=http://localhost:5000
   ```

   For production, set this to your deployed backend URL:

   ```env
   VITE_API_URL=https://your-backend-url.com
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   The frontend will start on `http://localhost:3000`

5. Build for production:
   ```bash
   npm run build
   ```

## API Documentation

### Base URL

```
http://localhost:5000
```

### Admin APIs

#### Create Doctor

```http
POST /admin/doctors
Content-Type: application/json

{
  "name": "Dr. John Doe",
  "specialization": "Cardiologist"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "Dr. John Doe",
    "specialization": "Cardiologist",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Get All Doctors (Admin)

```http
GET /admin/doctors
```

**Response:**

```json
{
  "success": true,
  "count": 1,
  "data": [...]
}
```

#### Create Appointment Slot

```http
POST /admin/slots
Content-Type: application/json

{
  "doctorId": "doctor_id_here",
  "startTime": "2024-01-15T10:00:00.000Z",
  "endTime": "2024-01-15T11:00:00.000Z",
  "capacity": 5
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "doctorId": "...",
    "startTime": "2024-01-15T10:00:00.000Z",
    "endTime": "2024-01-15T11:00:00.000Z",
    "capacity": 5,
    "bookedCount": 0,
    "isActive": true
  }
}
```

#### Get All Slots (Admin)

```http
GET /admin/slots
```

**Response:**

```json
{
  "success": true,
  "count": 1,
  "data": [...]
}
```

### User APIs

#### Get All Doctors

```http
GET /doctors
```

**Response:**

```json
{
  "success": true,
  "count": 1,
  "data": [...]
}
```

#### Get Slots by Doctor

```http
GET /slots?doctorId=doctor_id_here
```

**Response:**

```json
{
  "success": true,
  "count": 1,
  "data": [...]
}
```

#### Get Slot by ID

```http
GET /slots/:id
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "doctorId": {...},
    "startTime": "...",
    "endTime": "...",
    "capacity": 5,
    "bookedCount": 2,
    "isActive": true
  }
}
```

#### Create Booking

```http
POST /bookings
Content-Type: application/json

{
  "doctorId": "doctor_id_here",
  "slotId": "slot_id_here",
  "userIdentifier": "John Doe"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "doctorId": "...",
    "slotId": "...",
    "userIdentifier": "John Doe",
    "status": "PENDING",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "expiresAt": "2024-01-01T00:02:00.000Z"
  }
}
```

**Error Response (409 Conflict - Slot Full):**

```json
{
  "success": false,
  "message": "Slot is fully booked or no longer available"
}
```

#### Get Booking by ID

```http
GET /bookings/:id
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "doctorId": {...},
    "slotId": {...},
    "userIdentifier": "John Doe",
    "status": "CONFIRMED",
    "createdAt": "...",
    "expiresAt": "..."
  }
}
```

### Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error message here"
}
```

Common HTTP status codes:

- `400` - Bad Request (validation errors)
- `404` - Not Found
- `409` - Conflict (slot full, booking failed)
- `500` - Internal Server Error

## Key Features Implementation

### Mock Authentication System

The application includes a mock authentication system for admin access:

1. **Login Page**: Simple login form that accepts any username/password (mock authentication)
2. **Route Protection**: Admin routes (`/admin`) are protected and require authentication
3. **State Persistence**: Authentication state persists across page refreshes using localStorage
4. **Automatic Redirects**: Unauthenticated users are redirected to login, then back to their intended destination
5. **Logout Functionality**: Logout clears authentication state and redirects to home page

**Important**: This is a mock authentication system. Any credentials work for demonstration purposes. In production, this would be replaced with proper authentication (JWT, OAuth, etc.).

See `frontend/src/contexts/AuthContext.jsx` and `frontend/src/components/ProtectedRoute.jsx` for implementation details.

### Concurrency-Safe Booking

The booking system uses atomic MongoDB operations to prevent overbooking when multiple users attempt to book the same slot simultaneously:

1. **Atomic operations**: Uses `findOneAndUpdate` with conditions for atomic capacity checks
2. **Capacity validation**: The `bookedCount` increment only succeeds if capacity allows
3. **Race condition prevention**: MongoDB guarantees atomicity for single document operations
4. **Mathematical guarantee**: It's impossible for `bookedCount` to exceed `capacity` under any concurrency scenario

**How It Works:**

The critical operation uses `findOneAndUpdate` with a conditional check:

```javascript
AppointmentSlot.findOneAndUpdate(
  { bookedCount: { $lt: capacity } }, // Only update if capacity allows
  { $inc: { bookedCount: 1 } } // Atomically increment
);
```

When multiple users try to book simultaneously:

- Only the first operation succeeds (if `bookedCount < capacity`)
- Subsequent operations fail because the condition is no longer true
- This prevents overbooking without needing transactions or locks

See `backend/services/bookingService.js` for detailed implementation and `CONCURRENCY_EXPLANATION.md` for comprehensive concurrency documentation.

### Booking Expiry System

PENDING bookings automatically expire after 2 minutes:

1. **Background Worker**: Runs every 30 seconds to check for expired bookings
2. **Automatic Expiry**: PENDING bookings with `expiresAt < now` are marked as FAILED
3. **Capacity Release**: Slot capacity is released atomically when a booking expires using `$inc: { bookedCount: -1 }`
4. **Concurrency Safe**: Expiry processing uses atomic operations, so multiple expired bookings can be processed safely

**Note**: In the current implementation, bookings are confirmed immediately after creation, so PENDING bookings rarely exist long enough to expire. The expiry system is in place to handle edge cases and supports the booking lifecycle.

See `backend/services/expiryWorker.js` for implementation details.

### Booking Status Lifecycle

- **PENDING**: Initial state when booking is created
- **CONFIRMED**: Booking is successfully confirmed after capacity check passes
- **FAILED**: Booking failed due to capacity exceeded or expiry

**Current Implementation Flow:**

1. **Booking Creation**: Bookings are created with `PENDING` status
2. **Immediate Confirmation**: Since capacity check already passed, bookings are automatically confirmed using `confirmBooking()` method
3. **Final Status**: Bookings typically end up as `CONFIRMED` almost immediately

Bookings only move to `FAILED` if:

- The slot capacity is exceeded during booking (atomic operation fails)
- The booking expires (PENDING bookings older than 2 minutes are automatically marked as FAILED by the expiry worker)

**Note**: Although bookings go through the PENDING → CONFIRMED lifecycle, the confirmation happens so quickly (immediately after creation) that users typically see CONFIRMED status. The PENDING state exists to support the expiry worker and allows for future enhancements like payment processing delays.

## Assumptions

1. **Mock Authentication**:

   - The system uses mock authentication with a login page for admin access
   - Any username/password combination works (no real validation)
   - Authentication state is stored in localStorage (survives page refresh)
   - In production, this would be replaced with proper authentication (JWT tokens, OAuth, etc.)

2. **Booking Confirmation**: Bookings start as PENDING and are immediately confirmed if capacity check passes. In a real system, you might add delays for payment processing, email verification, or manual approval steps.

3. **Expiry Time**: Bookings expire after 2 minutes in PENDING state. This is a configurable parameter that can be adjusted based on business requirements.

4. **Slot Capacity**: Each slot can have multiple bookings (defined by capacity). This allows for group appointments or multiple patients per time slot.

5. **Time Zone**: All times are stored in UTC. The frontend displays times in the user's local timezone.

6. **Slot Filtering**: Only active slots that haven't started yet are shown to users for booking.

## Known Limitations

1. **Mock Authentication Only**:

   - The authentication system is mock-based (accepts any credentials)
   - No password validation or secure credential storage
   - Authentication state is stored in localStorage (vulnerable to XSS attacks)
   - No backend authentication middleware
   - Production deployment would require proper authentication (JWT tokens, OAuth, session management, etc.)

2. **No Email Notifications**: The system doesn't send email confirmations or reminders. This would be essential in production.

3. **No Payment Integration**: There's no payment processing for appointments.

4. **No Cancellation API**: While bookings can expire, there's no explicit cancellation endpoint for confirmed bookings.

5. **Single Expiry Worker**: The expiry worker runs in a single process. For high-scale deployments, consider using a dedicated job queue (Bull, Agenda, etc.).

6. **No Pagination**: API endpoints return all records. For production, implement pagination for large datasets.

7. **No Rate Limiting**: API endpoints don't have rate limiting. Consider adding rate limiting middleware for production.

## Deployment

### Backend Deployment (Render/Railway/AWS)

1. Set environment variables:

   - `PORT` (usually set by platform)
   - `MONGODB_URI` (your MongoDB connection string)
   - `NODE_ENV=production`

2. Set start command:

   ```bash
   npm start
   ```

3. Ensure MongoDB is accessible from the deployment platform.

### Frontend Deployment (Vercel/Netlify)

1. Set environment variables:

   - `VITE_API_URL` (your deployed backend URL)

2. Set build command:

   ```bash
   npm run build
   ```

3. Set output directory:

   ```
   dist
   ```

4. Ensure the backend CORS settings allow requests from your frontend domain.

## Testing

### Testing Authentication

To test the mock authentication system:

1. Try accessing `/admin` without logging in - should redirect to `/login`
2. Enter any username and password on the login page
3. Should redirect to `/admin` dashboard after login
4. Click "Logout" button in header - should clear session and redirect to home
5. Refresh page while logged in - authentication should persist (localStorage)
6. Try accessing `/admin` after logout - should redirect to login again

### Testing Concurrency

To test the concurrency-safe booking:

1. Create a slot with capacity of 1
2. Open multiple browser tabs/windows
3. Attempt to book the same slot simultaneously from different tabs
4. Only one booking should succeed; others should receive a 409 Conflict error

## Development

### Running Both Servers

In separate terminals:

**Terminal 1 (Backend):**

```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**

```bash
cd frontend
npm run dev
```

### Database Indexes

The system creates the following indexes for performance:

- **Doctor**: `createdAt`
- **AppointmentSlot**: `doctorId`, `startTime`, `isActive`, compound indexes for queries
- **Booking**: `slotId`, `status`, `createdAt`, `expiresAt`, compound indexes for expiry queries

## License

This project is provided as-is for educational and demonstration purposes.

## Additional Documentation

- **Concurrency Handling**: See `CONCURRENCY_EXPLANATION.md` for a detailed explanation of how the system handles concurrent booking attempts and prevents overbooking.

## Support

For issues or questions, please refer to the codebase documentation or create an issue in the repository.
