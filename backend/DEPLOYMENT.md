# TravaIQ Backend Deployment Guide (Render)

## Prerequisites
- GitHub account
- MongoDB Atlas account with a cluster set up
- Render account (free tier available)

## Step 1: Prepare Your Repository

1. Make sure all your code is committed to GitHub:
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. Ensure `.env` is in `.gitignore` (it should be by default)

## Step 2: Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Log in or create an account
3. Create a new cluster (free tier is fine)
4. Click "Connect" → "Connect your application"
5. Copy your connection string (it looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
6. Replace `<password>` with your actual database password
7. Add your database name at the end of the string

## Step 3: Deploy to Render

### Method 1: Using the Render Dashboard

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click "New +" → "Web Service"
3. Connect your GitHub account and select your repository
4. Configure the service:
   - **Name**: `travaiq-backend` (or your preferred name)
   - **Region**: Choose closest to your users (e.g., Oregon, Frankfurt)
   - **Branch**: `main`
   - **Root Directory**: `backend` (important!)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free

5. Add Environment Variables:
   - Click "Advanced" → "Add Environment Variable"
   - Add these variables:
     ```
     mongodb_url = your_mongodb_atlas_connection_string
     FRONTEND_ORIGIN = https://your-frontend-domain.vercel.app
     PORT = 5000
     NODE_ENV = production
     ```

6. Click "Create Web Service"

7. Wait for deployment (5-10 minutes)

8. Your backend will be available at: `https://travaiq-backend-xxxx.onrender.com`

### Method 2: Using render.yaml (Blueprint)

1. The `render.yaml` file is already configured
2. Go to Render Dashboard → "New +" → "Blueprint"
3. Connect your repository
4. Render will detect the `render.yaml` file
5. Add the environment variables as prompted
6. Click "Apply"

## Step 4: Test Your Deployment

1. Visit your Render URL + `/health`:
   ```
   https://your-backend-url.onrender.com/health
   ```

2. You should see:
   ```json
   {
     "status": "ok",
     "database": {
       "status": "connected",
       "connected": true
     }
   }
   ```

## Step 5: Update Frontend Configuration

After backend deployment, update your frontend `.env`:
```env
VITE_API_BASE_URL=https://your-backend-url.onrender.com
```

## Important Notes

### Free Tier Limitations
- Render free tier spins down after 15 minutes of inactivity
- First request after spin-down takes 30-60 seconds (cold start)
- 750 hours/month free
- Consider upgrading for production use

### MongoDB Atlas Free Tier
- 512 MB storage
- Shared RAM
- Good for development and small projects

### Security
- Never commit `.env` files
- Use strong passwords for MongoDB
- Keep API keys secure
- Enable MongoDB IP whitelist (0.0.0.0/0 for Render)

### CORS Configuration
- Make sure `FRONTEND_ORIGIN` matches your Vercel domain exactly
- Update after deploying frontend
- Can use comma-separated list for multiple domains

## Troubleshooting

### Build Fails
- Check if `package.json` is in the backend directory
- Verify Node version compatibility
- Check Render build logs

### Database Connection Issues
- Verify MongoDB connection string
- Check MongoDB Atlas IP whitelist (allow all: 0.0.0.0/0)
- Ensure database user has read/write permissions

### 503 Errors
- Backend might be spinning down (free tier)
- Wait 60 seconds and retry
- Check Render logs for errors

### CORS Errors
- Verify `FRONTEND_ORIGIN` environment variable
- Make sure it matches your Vercel domain exactly
- No trailing slash in the URL

## Monitoring

1. View logs in Render Dashboard → Your Service → "Logs"
2. Set up email alerts for service issues
3. Monitor MongoDB Atlas metrics

## Updating Your Deployment

Push to GitHub and Render will auto-deploy:
```bash
git add .
git commit -m "Update backend"
git push origin main
```

## Custom Domain (Optional)

1. In Render Dashboard → Settings → "Custom Domain"
2. Add your domain
3. Update DNS records as instructed
4. Update `FRONTEND_ORIGIN` if needed
