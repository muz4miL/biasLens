# BiasLens Deployment Guide for Vercel

Complete step-by-step instructions for deploying BiasLens to Vercel.

## Prerequisites

- [x] GitHub account
- [x] Vercel account (free tier is sufficient)
- [x] Google Gemini API key
- [x] BiasLens code ready to deploy

---

## Method 1: Deploy via Vercel Dashboard (Recommended)

### Step 1: Prepare Your Code

1. **Initialize Git repository** (if not already done):
   ```bash
   cd biaslens
   git init
   git add .
   git commit -m "Initial commit: BiasLens application"
   ```

2. **Create GitHub repository**:
   - Go to [github.com/new](https://github.com/new)
   - Name it `biaslens`
   - Don't initialize with README (we already have code)
   - Click "Create repository"

3. **Push to GitHub**:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/biaslens.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Connect to Vercel

1. **Go to Vercel**:
   - Visit [vercel.com](https://vercel.com)
   - Sign in (or sign up if you don't have an account)
   - You can sign in with GitHub (recommended)

2. **Import Project**:
   - Click "Add New..." → "Project"
   - You'll see your GitHub repositories
   - Find `biaslens` and click "Import"

### Step 3: Configure Project

Vercel will auto-detect Next.js settings:

- **Framework Preset**: Next.js (auto-detected)
- **Root Directory**: `./` (default is correct)
- **Build Command**: `npm run build` (auto-filled)
- **Output Directory**: `.next` (auto-filled)

**Don't click Deploy yet!** We need to add the environment variable first.

### Step 4: Add Environment Variables

1. **In the import screen**, scroll to "Environment Variables"
2. Add the following:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: Your actual Gemini API key
   - **Environment**: Select all (Production, Preview, Development)
3. Click "Add"

### Step 5: Deploy

1. Click **"Deploy"**
2. Wait for the build process (usually 1-3 minutes)
3. Watch the build logs if interested
4. When complete, you'll see "Congratulations!" with your live URL

### Step 6: Test Your Deployment

1. Click on your deployment URL (e.g., `biaslens.vercel.app`)
2. Test the application:
   - Try a quick comparison
   - Verify results appear correctly
   - Check that the "How it works" page loads
3. If errors occur, check the deployment logs in Vercel dashboard

---

## Method 2: Deploy via Vercel CLI

### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

### Step 2: Login

```bash
vercel login
```

Follow the prompts to authenticate with your Vercel account.

### Step 3: Deploy from Project Directory

```bash
cd biaslens
vercel
```

**Follow the prompts**:
- Set up and deploy? `Y`
- Which scope? (Select your account)
- Link to existing project? `N`
- Project name? `biaslens` (or press Enter for default)
- Directory location? `./` (press Enter)

This creates a preview deployment.

### Step 4: Add Environment Variable

```bash
vercel env add GEMINI_API_KEY
```

**Follow the prompts**:
- Value? (Paste your Gemini API key)
- Environments? Select `Production`, `Preview`, and `Development` (use space to select, enter to confirm)

### Step 5: Deploy to Production

```bash
vercel --prod
```

Your application is now live in production!

### Step 6: Get Your URL

```bash
vercel ls
```

This shows your deployments. The production URL will be listed.

---

## Post-Deployment Configuration

### Custom Domain (Optional)

1. Go to your project in Vercel dashboard
2. Navigate to "Settings" → "Domains"
3. Add your custom domain
4. Follow Vercel's instructions to update DNS records
5. Wait for DNS propagation (can take up to 48 hours)

### Environment Variables Management

**To update API key later**:

1. **Via Dashboard**:
   - Go to Project Settings → Environment Variables
   - Find `GEMINI_API_KEY`
   - Click "Edit" → Update value → Save
   - Redeploy for changes to take effect

2. **Via CLI**:
   ```bash
   vercel env rm GEMINI_API_KEY production
   vercel env add GEMINI_API_KEY production
   ```

### Automatic Deployments

Vercel automatically deploys:
- **Production**: Every push to `main` branch
- **Preview**: Every push to other branches or pull requests

To disable auto-deploy:
1. Go to Project Settings → Git
2. Customize branch settings

---

## Vercel Configuration File (Optional)

Create `vercel.json` in project root for advanced configuration:

```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1"],
  "env": {
    "GEMINI_API_KEY": "@gemini-api-key"
  }
}
```

**Note**: The `vercel.json` file is optional. Next.js projects work perfectly without it.

---

## Troubleshooting

### Build Fails

**Error**: `Module not found` or `Cannot find module`

**Solution**:
```bash
# Ensure dependencies are listed in package.json
npm install

# Commit the updated package-lock.json
git add package-lock.json
git commit -m "Update dependencies"
git push
```

### API Key Not Working

**Error**: API responses fail with authentication errors

**Solution**:
1. Verify the API key is correct in Vercel dashboard
2. Ensure it's added to "Production" environment
3. Redeploy after adding/updating environment variables
4. Test the API key locally first

### Rate Limiting Issues

**Error**: `429 Too Many Requests`

**Solution**:
- The app has built-in rate limiting (10 req/min)
- For higher limits, upgrade your Gemini API plan
- Consider implementing a queue system for heavy usage

### Environment Variable Not Found

**Error**: `GEMINI_API_KEY not configured`

**Solution**:
1. Check that the variable name is exactly `GEMINI_API_KEY`
2. Ensure it's added to the correct environment (Production)
3. Redeploy after adding the variable
4. Check Vercel logs: Project → Deployments → Click deployment → Runtime Logs

### Build Succeeds but App Doesn't Work

**Symptoms**: White screen, errors in browser console

**Solution**:
1. Check browser console for errors
2. Check Vercel runtime logs
3. Verify all files were committed to Git
4. Ensure `.env.local` is in `.gitignore` (it should be)
5. Check that environment variables are set in Vercel, not just locally

---

## Performance Optimization

### Edge Functions

Vercel automatically uses Edge Functions for Next.js API routes. No additional configuration needed.

### Caching

The app includes request caching in `lib/gemini.ts`. To adjust cache behavior:

```typescript
// In lib/gemini.ts
const requestCache = new Map<string, AIResponse>();

// To add cache expiration:
interface CacheEntry {
  response: AIResponse;
  timestamp: number;
}

const CACHE_TTL = 3600000; // 1 hour
```

### Analytics (Optional)

Enable Vercel Analytics:

1. Go to Project → Analytics
2. Click "Enable Analytics"
3. Add to your app:
   ```bash
   npm install @vercel/analytics
   ```
4. Update `app/layout.tsx`:
   ```typescript
   import { Analytics } from '@vercel/analytics/react';
   
   export default function RootLayout({ children }) {
     return (
       <html lang="en">
         <body>
           {children}
           <Analytics />
         </body>
       </html>
     );
   }
   ```

---

## Security Checklist

- [x] `.env.local` is in `.gitignore`
- [x] API key is never exposed to client
- [x] API key is only in Vercel environment variables
- [x] API routes validate inputs
- [x] Rate limiting is implemented
- [x] No sensitive data in client components
- [x] HTTPS is enforced (Vercel does this automatically)

---

## Monitoring

### Check Deployment Status

```bash
vercel ls
```

### View Logs

```bash
vercel logs YOUR_DEPLOYMENT_URL
```

Or via dashboard:
- Project → Deployments → Click deployment → Runtime Logs

### Monitor API Usage

Check your Gemini API usage:
1. Visit [Google AI Studio](https://makersuite.google.com)
2. Go to API section
3. View usage statistics

---

## Scaling Considerations

### Free Tier Limits

Vercel Free Tier includes:
- 100 GB bandwidth per month
- Unlimited deployments
- Serverless function execution: 100 GB-hours

For BiasLens, this is typically sufficient for:
- ~10,000 page views per month
- ~1,000 comparison requests per month

### Upgrading

If you exceed free tier:
1. Upgrade to Vercel Pro ($20/month)
2. Or optimize API usage with better caching
3. Or add user authentication to limit requests

---

## Rollback Procedure

If a deployment has issues:

1. **Via Dashboard**:
   - Go to Deployments
   - Find a previous working deployment
   - Click "⋯" → "Promote to Production"

2. **Via CLI**:
   ```bash
   vercel rollback
   ```

---

## Continuous Deployment Workflow

Recommended Git workflow:

```bash
# Create feature branch
git checkout -b feature/new-template

# Make changes
# ... edit files ...

# Commit and push
git add .
git commit -m "Add new scenario template"
git push origin feature/new-template

# This creates a preview deployment automatically
# Test the preview URL

# When ready, merge to main
git checkout main
git merge feature/new-template
git push origin main

# This triggers production deployment
```

---

## Support Resources

- **Vercel Documentation**: [vercel.com/docs](https://vercel.com/docs)
- **Next.js Deployment**: [nextjs.org/docs/deployment](https://nextjs.org/docs/deployment)
- **Vercel Community**: [github.com/vercel/vercel/discussions](https://github.com/vercel/vercel/discussions)
- **Gemini API Docs**: [ai.google.dev](https://ai.google.dev)

---

## Success Checklist

After deployment, verify:

- [ ] Application loads at Vercel URL
- [ ] "How it works" page loads correctly
- [ ] Quick comparison works
- [ ] Full report generates successfully
- [ ] Custom scenarios work
- [ ] Downloads work
- [ ] Mobile layout is responsive
- [ ] No console errors
- [ ] API key is secure
- [ ] Rate limiting is active

**Congratulations!** Your BiasLens application is now live! 🎉
