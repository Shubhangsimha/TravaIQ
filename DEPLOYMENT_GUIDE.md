# 🚀 TravaIQ Full Deployment Guide

Complete step-by-step guide to deploy TravaIQ to production using **Vercel (Frontend)** and **Render (Backend)**.

---

## 📋 Overview

- **Frontend**: React + Vite → Vercel
- **Backend**: Node.js + Express → Render  
- **Database**: MongoDB Atlas (Cloud)
- **Cost**: 100% FREE (using free tiers)

---

## ⚡ Quick Start (TL;DR)

If you're experienced with deployments:

### Backend (Render)
1. Push code to GitHub
2. Create Render Web Service
3. Set root directory to `backend`
4. Add environment variables: `mongodb_url`, `FRONTEND_ORIGIN`
5. Deploy

### Frontend (Vercel)
1. Create Vercel project from GitHub
2. Set root directory to `frontend`
3. Add environment variables: API keys + `VITE_API_BASE_URL`
4. Deploy
5. Update backend `FRONTEND_ORIGIN` with Vercel URL

---

## 📚 Detailed Deployment Steps

### Phase 1: Preparation (5 minutes)

#### 1.1 Verify Your Project
```bash
# Navigate to project root
cd C:\Users\shubh\TravaIQ

# Check both directories exist
ls backend/
ls frontend/
```

#### 1.2 Commit to GitHub
```bash
# If not already a git repo
git init
git add .
git commit -m "Initial commit - prepare for deployment"

# Create GitHub repo and push
git remote add origin https://github.com/YOUR_USERNAME/TravaIQ.git
git branch -M main
git push -u origin main
```

#### 1.3 Create Accounts (if needed)
- [GitHub](https://github.com/signup) - For code hosting
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) - For database
- [Render](https://dashboard.render.com/register) - For backend
- [Vercel](https://vercel.com/signup) - For frontend
- [Google Cloud](https://console.cloud.google.com/) - For API keys

---

### Phase 2: Backend Deployment (15-20 minutes)

#### 2.1 Set Up MongoDB Atlas

1. **Create Cluster**
   - Go to [MongoDB Atlas](https://cloud.mongodb.com/)
   - Click "Build a Database"
   - Choose FREE tier (M0)
   - Select your region (closest to you)
   - Click "Create"

2. **Create Database User**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Username: `travaiq_user`
   - Password: Generate secure password (save this!)
   - User Privileges: "Read and write to any database"
   - Click "Add User"

3. **Configure Network Access**
   - Go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for Render)
   - IP: `0.0.0.0/0`
   - Click "Confirm"

4. **Get Connection String**
   - Go to "Database" → Your Cluster
   - Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your actual password
   - Replace `<dbname>` with `travaiq`
   - Final format: `mongodb+srv://travaiq_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/travaiq?retryWrites=true&w=majority`

#### 2.2 Deploy Backend to Render

1. **Create Web Service**
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - Click "New +" → "Web Service"
   - Connect your GitHub account
   - Select your `TravaIQ` repository
   - Click "Connect"

2. **Configure Service**
   ```
   Name: travaiq-backend
   Region: Oregon (or closest to you)
   Branch: main
   Root Directory: backend
   Runtime: Node
   Build Command: npm install
   Start Command: npm start
   Instance Type: Free
   ```

3. **Add Environment Variables**
   Click "Advanced" → "Add Environment Variable"
   
   Add these variables:
   ```
   mongodb_url = mongodb+srv://travaiq_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/travaiq?retryWrites=true&w=majority
   
   FRONTEND_ORIGIN = http://localhost:5173
   (We'll update this after frontend deployment)
   
   PORT = 5000
   
   NODE_ENV = production
   ```

4. **Deploy**
   - Click "Create Web Service"
   - Wait 5-10 minutes for deployment
   - Your backend URL: `https://travaiq-backend-xxxx.onrender.com`

5. **Test Backend**
   - Visit: `https://your-backend-url.onrender.com/health`
   - Should see: `{"status":"ok","database":{"status":"connected","connected":true}}`
   - If database shows "disconnected", check MongoDB connection string

#### 2.3 Seed Your Database (Optional but Recommended)

```bash
# In your local terminal
cd backend

# Update .env with your MongoDB Atlas URL
# Edit .env file:
mongodb_url=mongodb+srv://travaiq_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/travaiq?retryWrites=true&w=majority

# Run seed script
npm run seed

# This creates:
# - 6 sample users (including admin)
# - 5 promo codes
# - Initial credit history
```

**Admin Login Credentials** (after seeding):
- Email: `shubhangsimha2@gmail.com`
- Role: admin
- Credits: 50

---

### Phase 3: Frontend Deployment (15-20 minutes)

#### 3.1 Get Google API Keys

**Google Gemini API Key** (AI trip generation)
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Get API Key" → "Create API key"
3. Copy the key (starts with `AIza...`)

**Google Places API Key** (location photos)
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project: "TravaIQ"
3. Enable APIs:
   - Search "Places API" → Enable
   - Search "Maps JavaScript API" → Enable
4. Go to "Credentials" → "Create Credentials" → "API Key"
5. Copy the key
6. (Optional) Click "Restrict Key" → HTTP referrers → Add your domain

**Google OAuth Client ID** (user login)
1. In Google Cloud Console → "Credentials"
2. Click "Create Credentials" → "OAuth 2.0 Client ID"
3. Configure OAuth consent screen (if prompted):
   - User Type: External
   - App name: TravaIQ
   - User support email: your email
   - Developer contact: your email
   - Save
4. Create OAuth Client ID:
   - Application type: Web application
   - Name: TravaIQ Web Client
   - Authorized JavaScript origins:
     ```
     http://localhost:5173
     https://your-vercel-domain.vercel.app
     ```
   - Authorized redirect URIs:
     ```
     http://localhost:5173
     https://your-vercel-domain.vercel.app
     ```
   - Click "Create"
   - Copy the Client ID (ends with `.apps.googleusercontent.com`)

#### 3.2 Deploy Frontend to Vercel

1. **Create Vercel Project**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "Add New" → "Project"
   - Click "Import" next to your GitHub repository
   - Click "Import"

2. **Configure Project**
   ```
   Framework Preset: Vite
   Root Directory: frontend
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

3. **Add Environment Variables**
   Click "Environment Variables" and add:
   
   ```
   VITE_APP_GEMINI_API_KEY
   Value: AIzaXXXXXXXXXXXXXXXXXXXXXXXXXXXX
   
   VITE_APP_GOOGLE_PLACE_API_KEY
   Value: AIzaYYYYYYYYYYYYYYYYYYYYYYYYYYYY
   
   VITE_APP_GOOGLE_CLIENT_ID
   Value: 123456789-xxxxxxxxxxxxxxxx.apps.googleusercontent.com
   
   VITE_API_BASE_URL
   Value: https://travaiq-backend-xxxx.onrender.com
   (Your Render backend URL - NO trailing slash!)
   
   VITE_DEV_RESET_SESSION
   Value: false
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait 2-5 minutes
   - Your frontend URL: `https://travaiq-frontend.vercel.app`

#### 3.3 Update Backend CORS

1. Go to Render Dashboard → Your Backend Service
2. Click "Environment"
3. Find `FRONTEND_ORIGIN` variable
4. Update value to: `https://your-vercel-domain.vercel.app`
5. Click "Save Changes"
6. Wait for automatic redeployment (~2 minutes)

#### 3.4 Update Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/) → Credentials
2. Click on your OAuth 2.0 Client ID
3. Update "Authorized JavaScript origins":
   - Add: `https://your-vercel-domain.vercel.app`
4. Update "Authorized redirect URIs":
   - Add: `https://your-vercel-domain.vercel.app`
5. Click "Save"

---

### Phase 4: Testing & Verification (10 minutes)

#### 4.1 Test Backend
```bash
# Health check
curl https://your-backend-url.onrender.com/health

# Should return:
# {"status":"ok","database":{"status":"connected","connected":true}}
```

#### 4.2 Test Frontend

Visit: `https://your-vercel-domain.vercel.app`

**Test Checklist**:
- [ ] Homepage loads without errors
- [ ] Click "Get Started" → Google login works
- [ ] After login, see credit count in header
- [ ] Create a new trip:
  - Enter destination, dates, budget
  - AI generates itinerary
  - Credit count decreases by 1
- [ ] View trip details
- [ ] Export PDF works
- [ ] View "My Trips" page
- [ ] (Admin only) Access admin dashboard at `/admin`

#### 4.3 Check Browser Console
- Open DevTools (F12)
- Look for errors in Console tab
- Check Network tab for failed API calls
- Verify no CORS errors

---

## 🐛 Common Issues & Solutions

### Issue: Backend shows "Database disconnected"
**Solution**: 
- Check MongoDB Atlas connection string
- Verify database user password
- Ensure IP whitelist includes `0.0.0.0/0`

### Issue: Frontend can't connect to backend (CORS error)
**Solution**:
- Verify `FRONTEND_ORIGIN` in Render matches Vercel URL exactly
- No trailing slash in URLs
- Wait for Render to redeploy after changing env vars

### Issue: Google login fails
**Solution**:
- Verify OAuth Client ID is correct in Vercel env vars
- Check authorized origins in Google Console include Vercel URL
- Clear browser cookies and try again

### Issue: "Insufficient credits" error when creating trip
**Solution**:
- Run seed script to add credits to your account
- Or use promo code feature to add credits
- Or use admin dashboard to add credits manually

### Issue: Backend "cold start" - slow first request
**Solution**:
- This is normal for Render free tier
- Backend spins down after 15 mins of inactivity
- First request takes 30-60 seconds
- Consider upgrading to paid tier for production

### Issue: Trip creation fails with no error
**Solution**:
- Check browser console for errors
- Verify Gemini API key is valid and has quota
- Check Render logs for backend errors
- Ensure MongoDB has proper indexes

### Issue: Images/photos not loading
**Solution**:
- Verify Google Places API key
- Check if Places API is enabled in Google Cloud
- Check browser console for API errors

---

## 📊 Monitoring & Maintenance

### Render (Backend)
- View logs: Render Dashboard → Your Service → "Logs"
- Monitor uptime: Built-in health checks
- Check database: MongoDB Atlas metrics

### Vercel (Frontend)
- View deployment history: Vercel Dashboard → Deployments
- Check build logs: Click on any deployment
- Enable analytics: Project Settings → Analytics

### MongoDB Atlas
- Monitor usage: Atlas Dashboard → Metrics
- Check connections: Current connections graph
- Review slow queries: Performance Advisor

---

## 🔄 Updating Your Deployment

### Automatic Updates (Recommended)
Both Vercel and Render auto-deploy when you push to GitHub:

```bash
git add .
git commit -m "Update feature X"
git push origin main
```

- Vercel: Auto-deploys frontend in ~2 minutes
- Render: Auto-deploys backend in ~5 minutes

### Manual Deployment

**Vercel CLI**:
```bash
cd frontend
vercel --prod
```

**Render**: 
- Dashboard → Manual Deploy → "Deploy latest commit"

---

## 💰 Cost Breakdown (Free Tiers)

| Service | Free Tier Limits | Cost After Limit |
|---------|------------------|------------------|
| **Vercel** | 100 GB bandwidth/month, Unlimited deployments | $20/month |
| **Render** | 750 hours/month, 512 MB RAM | $7/month |
| **MongoDB Atlas** | 512 MB storage, Shared cluster | $9/month |
| **Google Gemini** | 60 requests/min free | Pay per use |
| **Google Places** | $200 free credit/month | Pay per use |
| **Google OAuth** | Unlimited (free) | Always free |

**Total**: $0/month for small-scale usage 🎉

---

## 🔐 Security Checklist

- [ ] `.env` files NOT committed to GitHub
- [ ] MongoDB IP whitelist configured
- [ ] Google API keys restricted to your domains
- [ ] Strong database passwords used
- [ ] HTTPS enforced (automatic with Vercel/Render)
- [ ] OAuth credentials updated for production URLs
- [ ] Regular dependency updates (`npm audit`)
- [ ] Monitor API key usage in Google Cloud

---

## 🎯 Production Checklist

Before announcing your app:

- [ ] All features tested on production URLs
- [ ] Mobile responsive design verified
- [ ] Error handling tested (try with no credits, invalid inputs)
- [ ] Admin dashboard works correctly
- [ ] PDF export generates correctly
- [ ] Google OAuth works smoothly
- [ ] Page load times are acceptable
- [ ] No console errors on any page
- [ ] Database properly seeded
- [ ] Backup/export database (MongoDB Atlas → Collections → Export)
- [ ] Set up monitoring alerts
- [ ] Update Google API quotas if needed
- [ ] Consider custom domain for branding

---

## 📞 Need Help?

**Render Issues**: 
- [Render Docs](https://render.com/docs)
- [Render Community](https://community.render.com/)

**Vercel Issues**:
- [Vercel Docs](https://vercel.com/docs)
- [Vercel Support](https://vercel.com/support)

**MongoDB Issues**:
- [MongoDB Docs](https://docs.mongodb.com/)
- [Atlas Support](https://www.mongodb.com/support)

**Google API Issues**:
- [Google Cloud Console](https://console.cloud.google.com/support)
- Check API quotas and billing

---

## 🎉 Congratulations!

Your TravaIQ app is now live! 🚀

**Share your links**:
- Frontend: `https://your-vercel-domain.vercel.app`
- Backend API: `https://your-backend-url.onrender.com`

**Next Steps**:
- Add custom domain
- Enable Vercel Analytics
- Monitor usage and costs
- Gather user feedback
- Scale resources as needed

---

## 📂 Detailed Documentation

For more detailed instructions, see:
- [Backend Deployment Guide](backend/DEPLOYMENT.md)
- [Frontend Deployment Guide](frontend/DEPLOYMENT.md)
- [Environment Variables Reference](backend/.env.example)

---

*Happy Deploying! 🎊*
