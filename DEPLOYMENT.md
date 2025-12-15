# Deployment Guide

This guide will help you deploy the Healthcare Appointment Booking System:
- **Frontend**: Vercel
- **Backend**: Render

---

## Prerequisites

1. GitHub account
2. Vercel account (free tier available)
3. Render account (free tier available)
4. MongoDB Atlas account (free tier available) OR use Render's MongoDB add-on

---

## Step 1: Push to GitHub

### 1.1 Initialize Git Repository (if not already done)

```bash
# Navigate to project root
cd healthcare-appointment-system

# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Healthcare Appointment Booking System"
```

### 1.2 Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Repository name: `healthcare-appointment-system` (or your preferred name)
4. Description: "Full-stack healthcare appointment booking system"
5. Visibility: **Public** (or Private if you prefer)
6. **DO NOT** initialize with README, .gitignore, or license (we already have these)
7. Click **"Create repository"**

### 1.3 Push to GitHub

```bash
# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/healthcare-appointment-system.git

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## Step 2: Set Up MongoDB Atlas

### 2.1 Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new cluster (Free tier M0)
4. Wait for cluster to be created (2-3 minutes)

### 2.2 Configure Database Access

1. Click **"Database Access"** in left sidebar
2. Click **"Add New Database User"**
3. Authentication Method: **Password**
4. Create username and password (save these!)
5. User Privileges: **"Atlas admin"** or **"Read and write to any database"**
6. Click **"Add User"**

### 2.3 Configure Network Access

1. Click **"Network Access"** in left sidebar
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (for deployment) or add specific IPs
4. Click **"Confirm"**

### 2.4 Get Connection String

1. Click **"Database"** in left sidebar
2. Click **"Connect"** on your cluster
3. Choose **"Connect your application"**
4. Driver: **Node.js**, Version: **5.5 or later**
5. Copy the connection string (looks like: `mongodb+srv://username:<password>@cluster.mongodb.net/`)
6. Replace `<password>` with your actual password
7. Add database name at the end: `/healthcare-appointments`
8. Final connection string should look like:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/healthcare-appointments?retryWrites=true&w=majority
   ```

---

## Step 3: Deploy Backend to Render

### 3.1 Create Web Service on Render

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub account if not already connected
4. Select your repository: `healthcare-appointment-system`
5. Configure the service:
   - **Name**: `healthcare-appointment-backend` (or your preferred name)
   - **Region**: Choose closest to your users
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

### 3.2 Configure Environment Variables

Click **"Advanced"** → **"Add Environment Variable"** and add:

```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/healthcare-appointments?retryWrites=true&w=majority
NODE_ENV=production
```

**Important**: Replace `username`, `password`, and `cluster.mongodb.net` with your actual MongoDB Atlas credentials.

### 3.3 Deploy

1. Click **"Create Web Service"**
2. Render will start building and deploying your backend
3. Wait for deployment to complete (2-5 minutes)
4. Your backend URL will be: `https://your-service-name.onrender.com`

**Note**: Free tier on Render spins down after 15 minutes of inactivity. The first request after spin-down takes ~30 seconds. Consider upgrading to avoid this.

### 3.4 Test Backend

1. Open your backend URL in browser: `https://your-service-name.onrender.com`
2. You should see a simple JSON response or error (expected if there's no root route)
3. Test an API endpoint: `https://your-service-name.onrender.com/doctors`
4. Should return `{"success":true,"count":0,"data":[]}` or similar

---

## Step 4: Deploy Frontend to Vercel

### 4.1 Create Vercel Project

1. Go to [Vercel](https://vercel.com)
2. Sign in with GitHub
3. Click **"Add New..."** → **"Project"**
4. Import your GitHub repository: `healthcare-appointment-system`
5. Configure the project:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

### 4.2 Configure Environment Variables

Click **"Environment Variables"** and add:

```
VITE_API_URL=https://your-service-name.onrender.com
```

**Important**: Replace `your-service-name.onrender.com` with your actual Render backend URL (without `https://` if Vercel adds it automatically, or with it if needed).

### 4.3 Deploy

1. Click **"Deploy"**
2. Vercel will build and deploy your frontend
3. Wait for deployment to complete (1-2 minutes)
4. Your frontend URL will be: `https://your-project-name.vercel.app`

### 4.4 Update Frontend Environment Variable (if needed)

If your frontend needs the full URL with `https://`:

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Update `VITE_API_URL` to: `https://your-service-name.onrender.com`
3. Redeploy (automatic or manual)

---

## Step 5: Configure CORS

### 5.1 Update Backend CORS Settings

The backend should already have CORS configured, but verify it allows your Vercel domain:

**File**: `backend/server.js`

Make sure CORS is configured to allow your Vercel frontend:

```javascript
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://your-project-name.vercel.app' // Add your Vercel URL
  ],
  credentials: true
}));
```

Or for development/testing, allow all origins:

```javascript
app.use(cors()); // Allows all origins (for testing)
```

After updating, commit and push to GitHub. Render will automatically redeploy.

---

## Step 6: Test Deployment

### 6.1 Test Frontend

1. Open your Vercel URL: `https://your-project-name.vercel.app`
2. You should see the landing page
3. Try navigating to different pages
4. Check browser console for any errors

### 6.2 Test Backend Connection

1. Open browser DevTools (F12)
2. Go to Network tab
3. Try booking an appointment or viewing doctors
4. Check if API requests are going to your Render backend URL
5. Verify responses are successful (200 status)

### 6.3 Test Full Flow

1. Create a doctor in Admin Dashboard
2. Create an appointment slot
3. Book an appointment as a patient
4. Verify all functionality works

---

## Troubleshooting

### Backend Issues

**Problem**: Backend returns 502/503 errors
- **Solution**: Check Render logs for errors. Common issues:
  - MongoDB connection string incorrect
  - Environment variables not set
  - Port configuration issues

**Problem**: Backend times out on first request
- **Solution**: This is normal on Render free tier (spins down after inactivity). Wait ~30 seconds for first request.

**Problem**: MongoDB connection errors
- **Solution**: 
  - Verify MongoDB Atlas Network Access allows all IPs (0.0.0.0/0)
  - Check connection string has correct password
  - Ensure database name is included in connection string

### Frontend Issues

**Problem**: API calls fail with CORS errors
- **Solution**: 
  - Update backend CORS to include Vercel URL
  - Redeploy backend after CORS changes
  - Check `VITE_API_URL` environment variable in Vercel

**Problem**: Frontend shows blank page
- **Solution**: 
  - Check browser console for errors
  - Verify build succeeded in Vercel
  - Check environment variables are set correctly

**Problem**: API calls go to localhost instead of Render
- **Solution**: 
  - Verify `VITE_API_URL` in Vercel environment variables
  - Rebuild/redeploy frontend after setting environment variable

### MongoDB Issues

**Problem**: Cannot connect to MongoDB Atlas
- **Solution**:
  - Verify Network Access allows all IPs (0.0.0.0/0)
  - Check username and password in connection string
  - Ensure connection string includes database name
  - Check MongoDB Atlas cluster is running (not paused)

---

## Environment Variables Summary

### Backend (Render)

```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/healthcare-appointments?retryWrites=true&w=majority
NODE_ENV=production
```

### Frontend (Vercel)

```
VITE_API_URL=https://your-service-name.onrender.com
```

---

## Post-Deployment Checklist

- [ ] Backend deployed and accessible
- [ ] Frontend deployed and accessible
- [ ] MongoDB Atlas configured and connected
- [ ] CORS configured for Vercel domain
- [ ] Environment variables set correctly
- [ ] Tested creating a doctor
- [ ] Tested creating a slot
- [ ] Tested booking an appointment
- [ ] Tested admin authentication
- [ ] All API endpoints working
- [ ] No console errors in browser

---

## Updating After Deployment

### Backend Updates

1. Make changes locally
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Description of changes"
   git push origin main
   ```
3. Render will automatically detect changes and redeploy

### Frontend Updates

1. Make changes locally
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Description of changes"
   git push origin main
   ```
3. Vercel will automatically detect changes and redeploy

---

## Production Considerations

### Security

- [ ] Change mock authentication to real authentication (JWT, OAuth)
- [ ] Use environment variables for all secrets
- [ ] Enable HTTPS (automatically handled by Vercel/Render)
- [ ] Add rate limiting to API endpoints
- [ ] Implement proper CORS restrictions

### Performance

- [ ] Monitor Render backend for spin-down issues (consider upgrading)
- [ ] Add database indexing (already implemented)
- [ ] Consider CDN for static assets (Vercel handles this)
- [ ] Monitor MongoDB Atlas usage limits

### Monitoring

- [ ] Set up error tracking (Sentry, etc.)
- [ ] Monitor API response times
- [ ] Set up uptime monitoring
- [ ] Configure logging and log aggregation

---

## Support

If you encounter issues:

1. Check Render logs: Dashboard → Your Service → Logs
2. Check Vercel logs: Dashboard → Your Project → Deployments → View Function Logs
3. Check MongoDB Atlas logs: Dashboard → Monitoring
4. Check browser console for frontend errors
5. Verify all environment variables are set correctly

---

## URLs Reference

After deployment, you'll have:

- **Frontend**: `https://your-project-name.vercel.app`
- **Backend**: `https://your-service-name.onrender.com`
- **MongoDB**: Managed by MongoDB Atlas

Save these URLs for future reference!

