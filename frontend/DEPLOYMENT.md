# TravaIQ Frontend Deployment Guide (Vercel)

## Prerequisites
- GitHub account
- Vercel account (free tier available)
- Backend deployed on Render (see backend/DEPLOYMENT.md)
- Google API keys (Gemini, Places, OAuth)

## Step 1: Prepare Your Repository

1. Make sure all your code is committed to GitHub:
   ```bash
   git add .
   git commit -m "Prepare frontend for deployment"
   git push origin main
   ```

2. Ensure `.env` is in `.gitignore`

## Step 2: Get Your API Keys

### Google Gemini API Key (Required for AI trip generation)
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Get API Key"
3. Create a new API key or use existing
4. Copy the key

### Google Places API Key (Required for location photos)
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Places API" and "Maps JavaScript API"
4. Go to "Credentials" → "Create Credentials" → "API Key"
5. Copy the key
6. (Optional but recommended) Restrict the key to your domain

### Google OAuth Client ID (Required for login)
1. In Google Cloud Console, go to "Credentials"
2. Click "Create Credentials" → "OAuth 2.0 Client ID"
3. Choose "Web application"
4. Add authorized JavaScript origins:
   - `http://localhost:5173` (for development)
   - `https://your-vercel-domain.vercel.app` (for production)
5. Add authorized redirect URIs:
   - `http://localhost:5173`
   - `https://your-vercel-domain.vercel.app`
6. Copy the Client ID

## Step 3: Deploy to Vercel

### Using Vercel Dashboard (Recommended)

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)

2. Click "Add New" → "Project"

3. Import your GitHub repository

4. Configure the project:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend` (important!)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

5. Add Environment Variables:
   Click "Environment Variables" and add these:
   
   ```
   VITE_APP_GEMINI_API_KEY = your_gemini_api_key
   VITE_APP_GOOGLE_PLACE_API_KEY = your_places_api_key
   VITE_APP_GOOGLE_CLIENT_ID = your_oauth_client_id
   VITE_API_BASE_URL = https://your-backend-url.onrender.com
   VITE_DEV_RESET_SESSION = false
   ```
   
   **Important**: Make sure there are no trailing slashes in URLs!

6. Click "Deploy"

7. Wait for deployment (2-5 minutes)

8. Your frontend will be available at: `https://your-project-name.vercel.app`

### Using Vercel CLI (Alternative)

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

3. Login to Vercel:
   ```bash
   vercel login
   ```

4. Deploy:
   ```bash
   vercel
   ```

5. Follow the prompts:
   - Set up and deploy? **Y**
   - Which scope? Select your account
   - Link to existing project? **N**
   - Project name? `travaiq-frontend`
   - Directory? `./`
   - Override settings? **N**

6. Add environment variables:
   ```bash
   vercel env add VITE_APP_GEMINI_API_KEY
   vercel env add VITE_APP_GOOGLE_PLACE_API_KEY
   vercel env add VITE_APP_GOOGLE_CLIENT_ID
   vercel env add VITE_API_BASE_URL
   ```

7. Deploy to production:
   ```bash
   vercel --prod
   ```

## Step 4: Update Backend CORS

After frontend deployment, update your backend environment variable:

1. Go to Render Dashboard → Your Backend Service
2. Go to "Environment"
3. Update `FRONTEND_ORIGIN`:
   ```
   FRONTEND_ORIGIN = https://your-vercel-domain.vercel.app
   ```
4. Save and wait for automatic redeployment

## Step 5: Update Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project → "Credentials"
3. Edit your OAuth 2.0 Client ID
4. Add your Vercel domain to:
   - Authorized JavaScript origins: `https://your-vercel-domain.vercel.app`
   - Authorized redirect URIs: `https://your-vercel-domain.vercel.app`
5. Save

## Step 6: Test Your Deployment

1. Visit your Vercel URL: `https://your-vercel-domain.vercel.app`

2. Test these features:
   - ✅ Google login
   - ✅ View credits in header
   - ✅ Create a trip
   - ✅ View trip details
   - ✅ Export PDF
   - ✅ Admin dashboard (if admin user)

## Important Notes

### Vercel Free Tier
- 100 GB bandwidth/month
- Unlimited deployments
- Automatic HTTPS
- Great for production use!

### Environment Variables
- All Vite env vars must start with `VITE_`
- Changes require rebuild/redeploy
- Never expose API keys in client-side code (but Vite envs are client-side by nature)

### Build Configuration
- The `vercel.json` is already configured
- Enables SPA routing (all routes → index.html)
- Security headers included

### Performance
- Vercel edge network = fast globally
- Consider enabling Analytics in Vercel dashboard
- Monitor Core Web Vitals

## Troubleshooting

### Build Fails
- Check Node version (should be 18+)
- Verify all dependencies in `package.json`
- Check Vercel build logs
- Test build locally: `npm run build`

### Environment Variables Not Working
- Make sure they start with `VITE_`
- Redeploy after adding/changing env vars
- Check spelling exactly matches `.env.example`

### CORS Errors
- Verify backend `FRONTEND_ORIGIN` matches Vercel URL exactly
- No trailing slash in URLs
- Check browser console for exact error

### Google OAuth Fails
- Verify Client ID is correct
- Check authorized origins and redirect URIs
- Make sure Vercel URL is added to Google Console

### API Calls Fail
- Check `VITE_API_BASE_URL` is correct
- Verify backend is running (visit `/health` endpoint)
- Check browser network tab for errors
- Backend might be cold starting (Render free tier)

### Images/Assets Not Loading
- Check Vite build output
- Verify public folder structure
- Check browser console for 404s

## Monitoring

1. **Vercel Dashboard**:
   - View deployment history
   - Check build logs
   - Monitor traffic

2. **Browser DevTools**:
   - Console for errors
   - Network tab for API calls
   - Application tab for storage

3. **Vercel Analytics** (Optional):
   - Enable in project settings
   - Track page views and performance

## Updating Your Deployment

### Automatic (Recommended)
Push to GitHub and Vercel will auto-deploy:
```bash
git add .
git commit -m "Update frontend"
git push origin main
```

### Manual
Using Vercel CLI:
```bash
cd frontend
vercel --prod
```

## Custom Domain (Optional)

1. In Vercel Dashboard → Settings → "Domains"
2. Add your custom domain
3. Update DNS records as instructed by Vercel
4. Update Google OAuth credentials with new domain
5. Update backend `FRONTEND_ORIGIN`

## Production Checklist

Before going live, ensure:

- ✅ All API keys are set in Vercel environment variables
- ✅ Backend URL is correct (VITE_API_BASE_URL)
- ✅ Google OAuth has production domain authorized
- ✅ Backend CORS allows frontend domain
- ✅ Tested login, trip creation, and PDF export
- ✅ Admin dashboard works (if applicable)
- ✅ MongoDB has proper indexes and security
- ✅ Error handling works gracefully
- ✅ Mobile responsive design tested

## Security Best Practices

1. **API Keys**:
   - Keep Gemini API key usage monitored
   - Set up billing alerts in Google Cloud
   - Consider rate limiting on backend

2. **OAuth**:
   - Only authorize necessary domains
   - Use production credentials for production
   - Monitor OAuth usage

3. **Backend**:
   - Use HTTPS only (Render provides this)
   - Keep dependencies updated
   - Monitor for security vulnerabilities

## Getting Help

- **Vercel Docs**: https://vercel.com/docs
- **Vite Docs**: https://vitejs.dev/
- **Google Cloud Support**: https://console.cloud.google.com/support
- **Check deployment logs** in Vercel dashboard for specific errors
