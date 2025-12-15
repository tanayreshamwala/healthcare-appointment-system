# Quick Deployment Checklist

Use this checklist to ensure everything is ready for deployment.

## Pre-Deployment Checks

### Repository
- [ ] Git repository initialized
- [ ] All code committed locally
- [ ] `.gitignore` file exists and excludes:
  - [ ] `node_modules/`
  - [ ] `.env` files
  - [ ] `dist/` or `build/` folders
- [ ] No sensitive data (passwords, API keys) in code
- [ ] README.md is up to date

### Backend Checks
- [ ] `backend/package.json` has correct `start` script
- [ ] `backend/server.js` exists and is entry point
- [ ] CORS is configured (currently allows all origins - can restrict later)
- [ ] Environment variables are used (not hardcoded):
  - [ ] `PORT`
  - [ ] `MONGODB_URI`
  - [ ] `NODE_ENV`

### Frontend Checks
- [ ] `frontend/package.json` has `build` script
- [ ] `frontend/vite.config.js` exists
- [ ] API URL uses environment variable: `import.meta.env.VITE_API_URL`
- [ ] No hardcoded localhost URLs in production code

## GitHub Setup

- [ ] GitHub account created/signed in
- [ ] New repository created on GitHub
- [ ] Repository pushed to GitHub
- [ ] Verified files are on GitHub (check repository page)
- [ ] Confirmed `.env` files are NOT on GitHub

## MongoDB Atlas Setup

- [ ] MongoDB Atlas account created
- [ ] Free cluster created (M0)
- [ ] Database user created (username and password saved)
- [ ] Network Access configured (allow all IPs: 0.0.0.0/0)
- [ ] Connection string obtained:
  ```
  mongodb+srv://username:password@cluster.mongodb.net/healthcare-appointments?retryWrites=true&w=majority
  ```

## Render (Backend) Deployment

- [ ] Render account created/signed in
- [ ] GitHub connected to Render
- [ ] New Web Service created
- [ ] Configuration:
  - [ ] Repository selected
  - [ ] Root Directory: `backend`
  - [ ] Build Command: `npm install`
  - [ ] Start Command: `npm start`
- [ ] Environment variables set:
  - [ ] `PORT=5000`
  - [ ] `MONGODB_URI` (with actual MongoDB connection string)
  - [ ] `NODE_ENV=production`
- [ ] Service deployed successfully
- [ ] Backend URL noted: `https://your-service-name.onrender.com`
- [ ] Health check works: `https://your-service-name.onrender.com/health`

## Vercel (Frontend) Deployment

- [ ] Vercel account created/signed in (via GitHub)
- [ ] New project created
- [ ] Repository selected
- [ ] Configuration:
  - [ ] Framework Preset: Vite
  - [ ] Root Directory: `frontend`
  - [ ] Build Command: `npm run build`
  - [ ] Output Directory: `dist`
- [ ] Environment variable set:
  - [ ] `VITE_API_URL=https://your-service-name.onrender.com`
- [ ] Project deployed successfully
- [ ] Frontend URL noted: `https://your-project-name.vercel.app`

## Post-Deployment Testing

### Backend Tests
- [ ] Backend URL accessible
- [ ] Health endpoint works: `/health`
- [ ] API endpoints accessible: `/doctors`, `/slots`, etc.
- [ ] MongoDB connection working (check Render logs)

### Frontend Tests
- [ ] Frontend URL loads correctly
- [ ] No console errors in browser
- [ ] API calls going to Render backend (check Network tab)
- [ ] Can view doctors list
- [ ] Can view slots
- [ ] Can create booking
- [ ] Admin login works
- [ ] Admin dashboard accessible
- [ ] Can create doctors in admin
- [ ] Can create slots in admin

### Full Flow Test
- [ ] Create doctor (admin)
- [ ] Create slot (admin)
- [ ] View slots (patient view)
- [ ] Book appointment (patient)
- [ ] View booking confirmation
- [ ] View bookings in admin (by doctor)

## Security Reminders

- [ ] No `.env` files committed to GitHub
- [ ] Environment variables set in deployment platforms
- [ ] MongoDB password is strong
- [ ] Consider restricting CORS to specific domains in production
- [ ] Mock authentication noted (needs real auth for production)

## URLs to Save

After deployment, save these URLs:

- **Frontend**: `https://your-project-name.vercel.app`
- **Backend**: `https://your-service-name.onrender.com`
- **GitHub Repository**: `https://github.com/YOUR_USERNAME/healthcare-appointment-system`
- **MongoDB Atlas Dashboard**: `https://cloud.mongodb.com/`

## Common Issues to Check

If something doesn't work:

1. **Backend not responding**
   - Check Render logs for errors
   - Verify MongoDB connection string
   - Check environment variables are set

2. **Frontend can't connect to backend**
   - Verify `VITE_API_URL` in Vercel
   - Check CORS settings in backend
   - Check Network tab for actual API calls

3. **MongoDB connection errors**
   - Verify Network Access allows all IPs
   - Check username/password in connection string
   - Ensure database name is included

4. **Build failures**
   - Check build logs for specific errors
   - Verify all dependencies are in `package.json`
   - Check Node.js version compatibility

## Next Steps (Optional)

- [ ] Set up custom domain (Vercel and Render both support this)
- [ ] Set up monitoring/error tracking (Sentry, etc.)
- [ ] Configure automated deployments (already enabled)
- [ ] Add production environment variables for additional features
- [ ] Consider upgrading Render plan to avoid spin-down delays

