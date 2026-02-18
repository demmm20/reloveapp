# Deployment Guide

## Prerequisites

- Node.js 18.x or later
- Git repository connected to GitHub
- Vercel account

## Environment Configuration

### Development (Local)
- Uses `.env` file
- Backend: `http://localhost:3000` (via Vite proxy)

### Production (Vercel)
- Uses `.env.production` file
- Backend: `https://relove-backend-767774464368.asia-southeast2.run.app/api`

## Build Locally

Test the production build before deploying:

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

The build output will be in the `dist/` directory.

## Deploy to Vercel

### Option 1: Via Vercel Dashboard (Recommended)

1. **Sign in to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Sign in with your GitHub account

2. **Import Repository**
   - Click "Add New Project"
   - Select `jessica-wijaya/relove_admin` repository
   - Click "Import"

3. **Configure Project**
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (leave as default)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

4. **Environment Variables**
   Add the following in Vercel dashboard:
   - Key: `VITE_API_BASE`
   - Value: `https://relove-backend-767774464368.asia-southeast2.run.app/api`

5. **Deploy**
   - Click "Deploy"
   - Wait for the deployment to complete (~2-3 minutes)

6. **Auto-Deploy**
   - Every push to `main` branch will automatically deploy
   - Pull requests get preview deployments

### Option 2: Via Git Push

Simply push to the `main` branch:

```bash
git add .
git commit -m "Your commit message"
git push origin main
```

Vercel will automatically detect the push and deploy.

## Deployment Checklist

- [ ] Backend is running at production URL
- [ ] Backend CORS allows Vercel domain
- [ ] `.env.production` has correct `VITE_API_BASE`
- [ ] `tsconfig.app.json` has `noUnusedLocals: false`
- [ ] Build succeeds locally with `npm run build`
- [ ] All environment variables set in Vercel dashboard

## Troubleshooting

### Build Fails with TypeScript Errors

Make sure `tsconfig.app.json` has:
```json
{
  "compilerOptions": {
    "noUnusedLocals": false,
    "noUnusedParameters": false
  }
}
```

### API Requests Fail (404 or CORS)

1. Check backend URL in `.env.production`
2. Verify backend CORS settings allow your Vercel domain
3. Check Network tab in browser DevTools for actual request URL

**Backend CORS Configuration:**

Replace `app.enableCors();` in your backend `main.ts` with:

```typescript
app.enableCors({
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://relove-admin.vercel.app', // Your Vercel domain
    /\.vercel\.app$/, // Allow all Vercel preview deployments
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
  ],
  exposedHeaders: ['Content-Length', 'X-Request-Id'],
  maxAge: 3600,
});
```

### Images Not Loading

1. Verify backend Cloudinary service uses `type: 'upload'` (not `'authenticated'`)
2. Check if `/document-raw` endpoint exists in backend
3. Verify Cloudinary credentials are correct in backend

## Post-Deployment

After successful deployment:

1. **Get Vercel URL**
   - Vercel provides a URL like: `https://relove-admin-xxxxx.vercel.app`

2. **Update Backend CORS**
   - Add your Vercel domain to backend CORS whitelist
   - Example: `https://relove-admin-xxxxx.vercel.app`

3. **Test Admin Features**
   - Login with admin credentials
   - Test seller registration review
   - Verify images load correctly
   - Check all API endpoints work

4. **Custom Domain (Optional)**
   - Go to Vercel Dashboard → Your Project → Settings → Domains
   - Add your custom domain
   - Update DNS records as instructed

## Vercel CLI (Alternative)

Install Vercel CLI globally:

```bash
# Install
npm i -g vercel

# Or use without installing
npx vercel
```

Deploy commands:

```bash
# Deploy to preview
npx vercel

# Deploy to production
npx vercel --prod
```

## Monitoring

- **Vercel Dashboard**: Monitor deployments, logs, and analytics
- **Build Logs**: Check for any errors during build
- **Function Logs**: View API request logs (if using Vercel Functions)

## Rollback

If deployment fails, rollback in Vercel Dashboard:

1. Go to Deployments tab
2. Find the last working deployment
3. Click "..." → "Promote to Production"
