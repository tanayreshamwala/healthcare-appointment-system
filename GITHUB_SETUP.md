# GitHub Setup Guide

Quick guide to push your project to GitHub for deployment.

## Step 1: Initialize Git Repository

If you haven't initialized git yet, run these commands in the project root:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Healthcare Appointment Booking System"
```

## Step 2: Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Fill in the details:
   - **Repository name**: `healthcare-appointment-system` (or your preferred name)
   - **Description**: "Full-stack healthcare appointment booking system with Node.js, Express, MongoDB, React, and Chakra UI"
   - **Visibility**: 
     - **Public** - Anyone can see your code (recommended for portfolio)
     - **Private** - Only you can see it
   - **DO NOT** check "Initialize this repository with a README" (we already have one)
   - **DO NOT** check "Add .gitignore" (we already have one)
   - **DO NOT** select a license (unless you want to add one)
4. Click **"Create repository"**

## Step 3: Connect and Push

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/healthcare-appointment-system.git

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

## Step 4: Verify

1. Go to your GitHub repository page
2. You should see all your files there
3. Check that:
   - ✅ `.gitignore` files are present
   - ✅ `.env` files are **NOT** present (they should be ignored)
   - ✅ `node_modules/` folders are **NOT** present (they should be ignored)
   - ✅ All source code files are present

## Common Issues

### Issue: Authentication Required

If you get authentication errors, you may need to:

**Option 1: Use Personal Access Token (Recommended)**
1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Select scopes: `repo` (full control)
4. Copy the token
5. When pushing, use the token as password:
   ```bash
   git push -u origin main
   # Username: your_username
   # Password: your_token_here
   ```

**Option 2: Use SSH (Alternative)**
1. Set up SSH keys with GitHub
2. Use SSH URL instead:
   ```bash
   git remote set-url origin git@github.com:YOUR_USERNAME/healthcare-appointment-system.git
   git push -u origin main
   ```

### Issue: Large Files / node_modules Included

If `node_modules` or other large files are being tracked:

```bash
# Remove from git cache (but keep locally)
git rm -r --cached node_modules/
git rm -r --cached backend/node_modules/
git rm -r --cached frontend/node_modules/

# Add to .gitignore (should already be there, but verify)
# Then commit
git add .gitignore
git commit -m "Remove node_modules from tracking"
git push
```

### Issue: .env Files Included

If `.env` files are in your repository (they shouldn't be):

```bash
# Remove from git (but keep locally)
git rm --cached .env
git rm --cached backend/.env
git rm --cached frontend/.env

# Commit the removal
git commit -m "Remove .env files from repository"
git push
```

**IMPORTANT**: After removing `.env` from git, make sure:
- ✅ `.gitignore` includes `.env`
- ✅ Environment variables are set in Render (backend) and Vercel (frontend)

## Next Steps

After successfully pushing to GitHub:

1. ✅ Follow [DEPLOYMENT.md](./DEPLOYMENT.md) to deploy:
   - Backend to Render
   - Frontend to Vercel
   - Set up MongoDB Atlas

2. ✅ Set up environment variables in deployment platforms

3. ✅ Test the deployed application

## Branch Protection (Optional)

For production, consider setting up branch protection:

1. Go to repository → Settings → Branches
2. Add rule for `main` branch
3. Enable:
   - Require pull request reviews
   - Require status checks to pass
   - Require branches to be up to date

This prevents direct pushes to main and requires code review.

